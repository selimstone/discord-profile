const DISCORD_CDN = "https://cdn.discordapp.com";

const BADGE_HASHES = new Set([
  "2f766b95be1f0bfcc69404ab898cf71a",
  "3aa41de486fa12454c3761e8e223442e",
]);

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function isValidAvatarHash(value: string) {
  return /^(?:a_)?[a-f0-9]{32}$/i.test(value);
}

function isValidDecorationAsset(value: string) {
  return /^(?:a_)?[a-f0-9]{32}$/i.test(value);
}

async function fetchDiscordImage(urls: string[]) {
  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
          "User-Agent": "DiscordProfile/1.0",
        },
        cache: "force-cache",
        redirect: "follow",
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (response.ok && contentType.toLowerCase().startsWith("image/") && response.body) {
        const headers = new Headers({
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
          "X-Content-Type-Options": "nosniff",
        });

        const contentLength = response.headers.get("content-length");
        if (contentLength) headers.set("Content-Length", contentLength);

        return new Response(response.body, {
          status: 200,
          headers,
        });
      }
    } catch {
      // Try the next known Discord CDN format.
    }
  }

  return Response.json(
    { error: "Discord görseli şu anda alınamadı." },
    { status: 502 }
  );
}

export async function GET(request: Request, { params }: RouteContext) {
  const { path } = await params;

  if (!Array.isArray(path) || path.length === 0) {
    return Response.json({ error: "Geçersiz görsel yolu." }, { status: 400 });
  }

  const [kind, first, second] = path;

  if (kind === "avatar") {
    if (
      path.length !== 3 ||
      !/^\d{17,20}$/.test(first) ||
      !isValidAvatarHash(second)
    ) {
      return Response.json({ error: "Geçersiz avatar bilgisi." }, { status: 400 });
    }

    const base = `${DISCORD_CDN}/avatars/${first}/${second}`;
    const formats = second.startsWith("a_")
      ? [
          `${base}.gif?size=256`,
          `${base}.webp?size=256&animated=true`,
          `${base}.png?size=256`,
        ]
      : [`${base}.webp?size=256`, `${base}.png?size=256`];

    return fetchDiscordImage(formats);
  }

  if (kind === "default-avatar") {
    if (path.length !== 2 || !/^[0-5]$/.test(first)) {
      return Response.json({ error: "Geçersiz varsayılan avatar." }, { status: 400 });
    }

    return fetchDiscordImage([`${DISCORD_CDN}/embed/avatars/${first}.png`]);
  }

  if (kind === "decoration") {
    if (path.length !== 2 || !isValidDecorationAsset(first)) {
      return Response.json({ error: "Geçersiz avatar süslemesi." }, { status: 400 });
    }

    const sku = new URL(request.url).searchParams.get("sku");
    const urls = [];

    if (sku && /^\d{17,22}$/.test(sku)) {
      urls.push(
        `${DISCORD_CDN}/media/v1/collectibles-shop/${sku}/animated`,
        `${DISCORD_CDN}/media/v1/collectibles-shop/${sku}/static`
      );
    }

    urls.push(`${DISCORD_CDN}/avatar-decoration-presets/${first}.png?size=128`);
    return fetchDiscordImage(urls);
  }

  if (kind === "badge") {
    if (path.length !== 2 || !BADGE_HASHES.has(first)) {
      return Response.json({ error: "Geçersiz rozet görseli." }, { status: 400 });
    }

    return fetchDiscordImage([`${DISCORD_CDN}/badge-icons/${first}.png`]);
  }

  return Response.json({ error: "Bilinmeyen görsel türü." }, { status: 404 });
}
