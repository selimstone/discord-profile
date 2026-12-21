
"use client";

import { useEffect, useState } from "react";
import type { DiscordActivity } from "@/types/discord";
import { getAssetUrl } from "@/lib/getAssetUrl";

interface GameActivityProps {
  activity: DiscordActivity;
}

function formatElapsed(start?: number) {
  if (!start) return null;

  const distance = Math.max(0, Date.now() - start);
  const seconds = Math.floor(distance / 1000) % 60;
  const minutes = Math.floor(distance / 60000) % 60;
  const hours = Math.floor(distance / 3600000);

  const pad = (value: number) => value.toString().padStart(2, "0");

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

function GameIcon() {
  return (
    <div className="game-card-placeholder">
      ?
    </div>
  );
}

export default function GameActivity({
  activity,
}: GameActivityProps) {
  const [elapsed, setElapsed] = useState(() =>
    formatElapsed(activity.timestamps?.start)
  );

  useEffect(() => {
    const start = activity.timestamps?.start;

    if (!start) {
      setElapsed(null);
      return;
    }

    const update = () => setElapsed(formatElapsed(start));

    update();

    const interval = setInterval(update, 1000);

    return () => clearInterval(interval);
  }, [activity.timestamps?.start]);

  const largeImage = getAssetUrl(
    activity.application_id,
    activity.assets?.large_image
  );

  const smallImage = getAssetUrl(
    activity.application_id,
    activity.assets?.small_image
  );

  return (
    <section className="discord-section">
      <h2 className="discord-section-title">
        Playing a Game
      </h2>

      <div className="game-card">
        <div className="game-card-main">
          <div className="game-card-image-wrapper">
            {largeImage ? (
              <img
                className="game-card-image"
                src={largeImage}
                alt={activity.assets?.large_text || activity.name}
                draggable={false}
              />
            ) : (
              <GameIcon />
            )}

            {smallImage && largeImage && (
              <img
                className="game-card-small-image"
                src={smallImage}
                alt={activity.assets?.small_text || "Game icon"}
                draggable={false}
              />
            )}
          </div>

          <div className="game-card-content">
            <span
              className="game-card-label"
              title="Currently playing"
            >
              NOW PLAYING
            </span>

            <div
              className="game-card-name"
              title={activity.name}
            >
              {activity.name}
            </div>

            {activity.details && (
              <div
                className="game-card-detail"
                title={activity.details}
              >
                {activity.details}
              </div>
            )}

            {activity.state && (
              <div
                className="game-card-state"
                title={activity.state}
              >
                {activity.state}
              </div>
            )}
          </div>
        </div>

        {elapsed && (
          <div className="game-card-elapsed">
            <span className="game-card-live-dot" />
            {elapsed} elapsed
          </div>
        )}

        {activity.buttons && activity.buttons.length > 0 && (
          <div className="game-card-buttons">
            {activity.buttons.map((button, index) => (
              <span
                className="game-card-button"
                key={`${button}-${index}`}
              >
                {button}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
