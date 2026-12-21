"use client";

import { useEffect, useState } from "react";
import type { SpotifyData } from "@/types/discord";

interface SpotifyCardProps {
  spotify: SpotifyData;
}

interface SpotifyLinks {
  albumUrl: string;
  artists: {
    name: string;
    url: string;
  }[];
}

function formatTime(ms: number) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

const SPOTIFY_PATH =
  "M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0Zm5.503 17.303a.75.75 0 0 1-1.032.247c-2.827-1.728-6.386-2.12-10.575-1.163a.75.75 0 0 1-.334-1.462c4.586-1.047 8.52-.596 11.694 1.347a.75.75 0 0 1 .247 1.031Zm1.472-3.276a.937.937 0 0 1-1.29.309c-3.236-1.99-8.17-2.566-11.997-1.404a.938.938 0 0 1-.544-1.794c4.373-1.327 9.803-.685 13.522 1.6a.938.938 0 0 1 .309 1.289Zm.126-3.412c-3.881-2.306-10.285-2.518-13.994-1.392a1.125 1.125 0 1 1-.653-2.153c4.257-1.293 11.334-1.043 15.809 1.613a1.125 1.125 0 0 1-1.162 1.932Z";

export default function SpotifyCard({ spotify }: SpotifyCardProps) {
  const [now, setNow] = useState(Date.now());
  const [links, setLinks] = useState<SpotifyLinks | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLinks(null);

    fetch(`/api/spotify/track/${spotify.track_id}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Spotify bağlantıları alınamadı.");
        }

        return res.json();
      })
      .then((data: SpotifyLinks) => {
        if (!controller.signal.aborted) {
          setLinks(data);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error(error);
        }
      });

    return () => controller.abort();
  }, [spotify.track_id]);

  const start = spotify.timestamps?.start;
  const end = spotify.timestamps?.end;

  const duration = start && end ? end - start : 0;
  const elapsed = start ? Math.max(0, now - start) : 0;
  const current = duration ? Math.min(elapsed, duration) : elapsed;

  const progress = duration
    ? Math.min(100, (elapsed / duration) * 100)
    : 0;

  const trackUrl = `https://open.spotify.com/track/${spotify.track_id}`;

  return (
    <section className="discord-section">
      <div className="spotify-card">
        {/* Başlık + logo */}
        <div className="spotify-card-header">
          <h2 className="spotify-card-title">Listening to Spotify</h2>

          <a
            href={trackUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Spotify'da aç"
            className="spotify-card-logo"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d={SPOTIFY_PATH} />
            </svg>
          </a>
        </div>

        {/* Kapak + bilgiler */}
        <div className="spotify-card-main">
          {links?.albumUrl ? (
            <a
              href={links.albumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spotify-card-cover"
              aria-label="Albümü Spotify'da aç"
            >
              <img src={spotify.album_art_url} alt={spotify.album} />
            </a>
          ) : (
            <div className="spotify-card-cover">
              <img src={spotify.album_art_url} alt={spotify.album} />
            </div>
          )}

          <div className="spotify-card-content">
            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spotify-card-song"
              title={spotify.song}
            >
              {spotify.song}
            </a>

            <div className="spotify-card-line">
              by{" "}
              {links?.artists?.length
                ? links.artists.map((artist, index) => (
                    <span key={artist.url}>
                      {index > 0 && ", "}
                      <a
                        href={artist.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {artist.name}
                      </a>
                    </span>
                  ))
                : spotify.artist}
            </div>

            {spotify.album && (
              <div className="spotify-card-line">
                on{" "}
                {links?.albumUrl ? (
                  <a
                    href={links.albumUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {spotify.album}
                  </a>
                ) : (
                  spotify.album
                )}
              </div>
            )}
          </div>
        </div>

        {/* İlerleme */}
        {duration > 0 && (
          <div className="spotify-card-player">
            <div
              className="spotify-card-progress"
              role="progressbar"
              aria-label="Şarkı ilerlemesi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <div style={{ width: `${progress}%` }} />
            </div>

            <div className="spotify-card-times">
              <span>{formatTime(current)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        )}

        {/* Buton */}
        <a
          href={trackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="spotify-card-button"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={SPOTIFY_PATH} />
          </svg>
          <span>Play on Spotify</span>
        </a>
      </div>
    </section>
  );
}