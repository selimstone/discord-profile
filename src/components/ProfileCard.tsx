"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { DiscordUser, LanyardPresence } from "@/types/discord";
import ProfileBanner from "./ProfileBanner";
import DiscordStatus from "./DiscordStatus";
import SpotifyCard from "./SpotifyCard";
import GameActivity from "./GameActivity";

interface ProfileCardProps {
  presence: LanyardPresence;
}

function getDiscordCreatedAt(id: string) {
  const discordEpoch = 1420070400000;

  try {
    return new Date(Number(BigInt(id) >> 22n) + discordEpoch);
  } catch {
    return null;
  }
}

function getMemberSince(id: string) {
  const createdAt = getDiscordCreatedAt(id);

  if (!createdAt || Number.isNaN(createdAt.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(createdAt);
}

function getDefaultAvatarIndex(id: string) {
  try {
    return Number((BigInt(id) >> 22n) % 6n);
  } catch {
    return 0;
  }
}

function getAccountAgeDescription(id: string) {
  const createdAt = getDiscordCreatedAt(id);

  if (!createdAt || Number.isNaN(createdAt.getTime())) {
    return "Discord hesap yaşı";
  }

  const now = new Date();
  let years = now.getUTCFullYear() - createdAt.getUTCFullYear();
  let months = now.getUTCMonth() - createdAt.getUTCMonth();

  if (now.getUTCDate() < createdAt.getUTCDate()) {
    months -= 1;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return `${years} yıl, ${months} ay`;
}

function getBadges(user: DiscordUser) {
  const badges = [
    {
      label: "Hesap Yaşı",
      description: getAccountAgeDescription(user.id),
      image:
        "https://cdn.discordapp.com/badge-icons/2f766b95be1f0bfcc69404ab898cf71a.png",
    },
  ];

  // HypeSquad Balance is public flag bit 8 (value 256).
  if (((user.public_flags ?? 0) & (1 << 8)) !== 0) {
    badges.push({
      label: "HypeSquad Dengesi",
      description: "Kaosun içindeki sakinlik",
      image:
        "https://cdn.discordapp.com/badge-icons/3aa41de486fa12454c3761e8e223442e.png",
    });
  }

  return badges;
}

type Badge = ReturnType<typeof getBadges>[number];

function BadgeItem({ badge }: { badge: Badge }) {
  const [position, setPosition] = useState<{
    left: number;
    top: number;
    placement: "top" | "bottom";
  } | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  function showTooltip(element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    const placement = rect.top > 100 ? "top" : "bottom";

    const left = Math.max(
      108,
      Math.min(window.innerWidth - 108, rect.left + rect.width / 2)
    );

    setPosition({
      left,
      top: placement === "top" ? rect.top - 10 : rect.bottom + 10,
      placement,
    });
  }

  return (
    <>
      <span
        className="discord-badge"
        aria-label={`${badge.label} · ${badge.description}`}
        tabIndex={0}
        onMouseEnter={(event) => showTooltip(event.currentTarget)}
        onMouseLeave={() => setPosition(null)}
        onFocus={(event) => showTooltip(event.currentTarget)}
        onBlur={() => setPosition(null)}
      >
        {imageFailed ? (
          <span className="discord-badge-fallback" aria-hidden="true">
            ✦
          </span>
        ) : (
          <img
            src={badge.image}
            alt={badge.label}
            onError={() => setImageFailed(true)}
            draggable={false}
          />
        )}
      </span>

      {position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`badge-tooltip-portal badge-tooltip-${position.placement}`}
            style={{
              left: position.left,
              top: position.top,
            }}
            role="tooltip"
          >
            <span>{badge.label}</span>

            <span className="discord-tooltip-description">
              {badge.description}
            </span>

            <span className="badge-tooltip-portal-arrow" />
          </div>,
          document.body
        )}
    </>
  );
}

function DiscordAvatar({ user }: { user: DiscordUser }) {
  const defaultAvatarUrl = `https://cdn.discordapp.com/embed/avatars/${getDefaultAvatarIndex(user.id)}.png`;
  const isAnimated = user.avatar?.startsWith("a_") ?? false;

  const avatarSources = user.avatar
    ? [
        `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=256${isAnimated ? "&animated=true" : ""}`,
        ...(isAnimated
          ? [
              `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.gif?size=256`,
            ]
          : []),
        `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`,
        defaultAvatarUrl,
      ]
    : [defaultAvatarUrl];

  const [sourceIndex, setSourceIndex] = useState(0);
  const src = avatarSources[Math.min(sourceIndex, avatarSources.length - 1)];

  return (
    <img
      className="discord-avatar"
      src={src}
      alt=""
      draggable={false}
      onError={() => {
        setSourceIndex((current) =>
          Math.min(current + 1, avatarSources.length - 1)
        );
      }}
    />
  );
}

function AvatarDecoration({
  decoration,
}: {
  decoration: NonNullable<DiscordUser["avatar_decoration_data"]>;
}) {
  const sources = [
    ...(decoration.sku_id
      ? [
          `https://cdn.discordapp.com/media/v1/collectibles-shop/${decoration.sku_id}/animated`,
          `https://cdn.discordapp.com/media/v1/collectibles-shop/${decoration.sku_id}/static`,
        ]
      : []),
    ...(decoration.asset
      ? [
          `https://cdn.discordapp.com/avatar-decoration-presets/${decoration.asset}.png?size=128`,
        ]
      : []),
  ];

  const [sourceIndex, setSourceIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  if (sources.length === 0 || failed) {
    return null;
  }

  return (
    <img
      className="discord-decoration"
      src={sources[Math.min(sourceIndex, sources.length - 1)]}
      alt=""
      draggable={false}
      onError={() => {
        if (sourceIndex < sources.length - 1) {
          setSourceIndex((current) => current + 1);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}

export default function ProfileCard({ presence }: ProfileCardProps) {
  const user = presence.discord_user;

  const displayName =
    user.display_name || user.global_name || user.username;

  const decoration = user.avatar_decoration_data;
  const badges = getBadges(user);

  const gameActivities = (presence.activities || []).filter(
    (activity) => activity.type === 0
  );

  return (
    <article className="discord-card">
      <div className="discord-top">
        <ProfileBanner bannerUrl="/images/banner.png" />

        {badges.length > 0 && (
          <div className="discord-badges">
            {badges.map((badge) => (
              <BadgeItem badge={badge} key={badge.label} />
            ))}
          </div>
        )}

        <div className="discord-avatar-wrapper">
          <div className="discord-avatar-border">
            <DiscordAvatar
              user={user}
              key={`${user.id}-${user.avatar ?? "default"}`}
            />

            <DiscordStatus status={presence.discord_status} />
          </div>

          {decoration && (
            <AvatarDecoration
              decoration={decoration}
              key={`${decoration.sku_id ?? ""}-${decoration.asset}`}
            />
          )}
        </div>
      </div>

      <div className="discord-profile-content">
        <header className="discord-identity">
          <div className="discord-display-name">{displayName}</div>
          <div className="discord-username">@{user.username}</div>
        </header>

        <section className="discord-about">
          <img
            className="discord-about-image"
            src="/images/twice.webp"
            alt="TWICE"
            draggable={false}
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />

          <div className="discord-section-title">About Me</div>
          <p className="discord-about-text">just be yourself.</p>
        </section>

        <section className="discord-section">
          <h2 className="discord-section-title">
            Discord Member Since
          </h2>

          <span className="discord-member-date">
            {getMemberSince(user.id)}
          </span>
        </section>

        {presence.spotify && presence.listening_to_spotify && (
          <SpotifyCard spotify={presence.spotify} />
        )}

        {gameActivities.map((activity, index) => (
          <GameActivity
            activity={activity}
            key={`${activity.name}-${index}`}
          />
        ))}
      </div>
    </article>
  );
}
