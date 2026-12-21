import { NextResponse } from "next/server";

let cachedToken: string | null = null;
let tokenExpiresAt = 0;

async function getSpotifyToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 60000) {
    return cachedToken;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Spotify API bilgileri bulunamadı.");
  }

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",
      headers: {
        Authorization:
          `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Spotify erişim anahtarı alınamadı.");
  }

  const data = await response.json();

  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;

  return cachedToken;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!/^[a-zA-Z0-9]{22}$/.test(id)) {
      return NextResponse.json(
        { error: "Geçersiz Spotify şarkı ID'si." },
        { status: 400 }
      );
    }

    const token = await getSpotifyToken();

    const response = await fetch(
      `https://api.spotify.com/v1/tracks/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

if (!response.ok) {
  const details = await response.text();

  console.error("Spotify API:", response.status, details);

  return NextResponse.json(
    {
      error: "Spotify şarkı bilgileri alınamadı.",
      status: response.status,
      details,
    },
    { status: response.status }
  );
}

    const track = await response.json();

    return NextResponse.json({
      albumUrl: track.album.external_urls.spotify,
      artists: track.artists.map(
        (artist: {
          name: string;
          external_urls: { spotify: string };
        }) => ({
          name: artist.name,
          url: artist.external_urls.spotify,
        })
      ),
    });
  } catch (error) {
    console.error("Spotify API error:", error);

    return NextResponse.json(
      { error: "Spotify bağlantısı başarısız." },
      { status: 500 }
    );
  }
}