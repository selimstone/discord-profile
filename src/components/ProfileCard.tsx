
"use client";

import type { LanyardPresence } from "@/types/discord";
import ProfileBanner from "./ProfileBanner";
import DiscordStatus from "./DiscordStatus";
import SpotifyCard from "./SpotifyCard";
import GameActivity from "./GameActivity";

interface ProfileCardProps {
  presence: LanyardPresence;
}

function getMemberSince(id: string) {
  try {
    const discordEpoch = 1420070400000;
    const timestamp =
      Math.floor(Number(id) / 4194304) + discordEpoch;

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(timestamp));
  } catch {
    return "Unknown";
  }
}

function getDefaultAvatarIndex(id: string) {
  let remainder = 0;

  for (const digit of id) {
    remainder = (remainder * 10 + Number(digit)) % 6;
  }

  return remainder;
}

function getBadges() {
  return [
    {
      label: "Hesap Yaşı",
      description: "Bristlecone çamı · 8 yıl, 4 ay",
      image:
        "https://cdn.discordapp.com/badge-icons/2f766b95be1f0bfcc69404ab898cf71a.png",
    },
    {
      label: "Yayın",
      description: "Yeni gelen · 1 saat yayın",
      image:
        "https://cdn.discordapp.com/badge-icons/30670da18925260946379b7fe10def26.png",
    },
    {
      label: "HypeSquad Dengesi",
      description: "Kaosun içindeki sakinlik",
      image:
        "https://cdn.discordapp.com/badge-icons/3aa41de486fa12454c3761e8e223442e.png",
    },
  ];
}

export default function ProfileCard({ presence }: ProfileCardProps) {
  const user = presence.discord_user;

  const displayName =
    user.display_name || user.global_name || user.username;

  const avatarUrl = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`
    : `https://cdn.discordapp.com/embed/avatars/${getDefaultAvatarIndex(user.id)}.png`;

  const decorationUrl = user.avatar_decoration_data?.asset
    ? `https://cdn.discordapp.com/avatar-decoration-presets/${user.avatar_decoration_data.asset}.png?size=128`
    : null;

  const badges = getBadges();

  const gameActivities = (presence.activities || []).filter(
    (activity) => activity.type === 0
  );

  return (
    <article className="discord-card">
      <div style={{ position: "relative" }}>
        <ProfileBanner bannerUrl="/images/banner.png" />

        <div className="discord-avatar-wrapper">
          <div className="discord-avatar-border">
            <img
              className="discord-avatar"
              src={avatarUrl}
              alt={`${displayName} profil fotoğrafı`}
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
          <div className="discord-name-row">
            <div className="discord-display-name">
              {displayName}
            </div>

            {badges.length > 0 && (
              <div className="discord-badges">
                {badges.map((badge) => (
                  <span
                    className="discord-badge"
                    key={badge.label}
                    title={`${badge.label} · ${badge.description}`}
                  >
                    <img src={badge.image} alt={badge.label} />
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="discord-username">
            @{user.username}
          </div>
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

          <div className="discord-section-title">
            About Me
          </div>

          <p className="discord-about-text">
            just be yourself.
          </p>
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
