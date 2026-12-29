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
        "/api/discord-media/badge/2f766b95be1f0bfcc69404ab898cf71a",
    },
  ];

  // HypeSquad Balance is public flag bit 8 (value 256).
  if (((user.public_flags ?? 0) & (1 << 8)) !== 0) {
    badges.push({
      label: "HypeSquad Dengesi",
      description: "Kaosun içindeki sakinlik",
      image:
        "/api/discord-media/badge/3aa41de486fa12454c3761e8e223442e",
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

export default function ProfileCard({ presence }: ProfileCardProps) {
  const user = presence.discord_user;

  const displayName =
    user.display_name || user.global_name || user.username;

  const avatarUrl = user.avatar
    ? `/api/discord-media/avatar/${user.id}/${encodeURIComponent(user.avatar)}`
    : `/api/discord-media/default-avatar/${getDefaultAvatarIndex(user.id)}`;

  const decorationUrl = user.avatar_decoration_data?.asset
    ? `/api/discord-media/decoration/${encodeURIComponent(user.avatar_decoration_data.asset)}${user.avatar_decoration_data.sku_id ? `?sku=${encodeURIComponent(user.avatar_decoration_data.sku_id)}` : ""}`
    : null;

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
            <img
              className="discord-avatar"
              src={avatarUrl}
              alt=""
              draggable={false}
            />

            <DiscordStatus status={presence.discord_status} />
          </div>

          {decorationUrl && (
            <img
              className="discord-decoration"
              src={decorationUrl}
              alt=""
              draggable={false}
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
