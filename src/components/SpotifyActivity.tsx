
"use client";

import { useEffect, useState } from "react";
import type { SpotifyData } from "@/types/discord";

interface SpotifyActivityProps {
  spotify: SpotifyData;
}

interface SpotifyLinks {
  albumUrl: string;
  artists: {
    name: string;
    url: string;
  }[];
}

function formatTime(milliseconds: number) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function SpotifyActivity({
  spotify,
}: SpotifyActivityProps) {
  const [now, setNow] = useState(Date.now());
  const [links, setLinks] = useState<SpotifyLinks | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLinks(null);

    fetch(`/api/spotify/track/${spotify.track_id}`, {
      signal: controller.signal,
    })
.then(async (response) => {
  const data = await response.json();

  if (!response.ok) {
    console.error("Spotify API hatası:", data);
    throw new Error(data.details || data.error);
  }

  return data;
})
      .then((data: SpotifyLinks) => {
        if (!controller.signal.aborted) {
          setLinks(data);
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Spotify bağlantı bilgileri alınamadı:", error);
        }
      });

    return () => controller.abort();
  }, [spotify.track_id]);

  const start = spotify.timestamps?.start;
  const end = spotify.timestamps?.end;

  const duration = start && end ? end - start : 0;
  const elapsed = start ? Math.max(0, now - start) : 0;

  const displayedElapsed =
    duration > 0 ? Math.min(elapsed, duration) : elapsed;

  const progress =
    duration > 0
      ? Math.min(100, Math.max(0, (elapsed / duration) * 100))
      : 0;

  const trackUrl = `https://open.spotify.com/track/${spotify.track_id}`;

  return (
    <section className="discord-section">
      <h2 className="discord-section-title">
        Listening to Spotify
      </h2>

      <div className="discord-activity spotify-activity">
        {links?.albumUrl ? (
          <a
            className="spotify-cover-link"
            href={links.albumUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Albümü Spotify'da aç"
          >
            <img
              className="discord-activity-image"
              src={spotify.album_art_url}
              alt={spotify.album}
              draggable={false}
            />
          </a>
        ) : (
          <div className="spotify-cover-link">
            <img
              className="discord-activity-image"
              src={spotify.album_art_url}
              alt={spotify.album}
              draggable={false}
            />
          </div>
        )}

        <div className="discord-activity-info">
          <div className="spotify-song-row">
            <a
              className="spotify-song-link"
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={spotify.song}
            >
              {spotify.song}
            </a>

            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spotify-logo-link"
              aria-label="Spotify'da şarkıyı aç"
              title="Spotify'da aç"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="#1ED760"
                aria-hidden="true"
              >
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0Zm5.503 17.303a.75.75 0 0 1-1.032.247c-2.827-1.728-6.386-2.12-10.575-1.163a.75.75 0 0 1-.334-1.462c4.586-1.047 8.52-.596 11.694 1.347a.75.75 0 0 1 .247 1.031Zm1.472-3.276a.937.937 0 0 1-1.29.309c-3.236-1.99-8.17-2.566-11.997-1.404a.938.938 0 0 1-.544-1.794c4.373-1.327 9.803-.685 13.522 1.6a.938.938 0 0 1 .309 1.289Zm.126-3.412c-3.881-2.306-10.285-2.518-13.994-1.392a1.125 1.125 0 1 1-.653-2.153c4.257-1.293 11.334-1.043 15.809 1.613a1.125 1.125 0 0 1-1.162 1.932Z" />
              </svg>
            </a>
          </div>

          <div className="spotify-artist-links">
            {links?.artists?.length ? (
              links.artists.map((artist, index) => (
                <span key={`${artist.url}-${index}`}>
                  {index > 0 && ", "}
                  <a
                    className="spotify-artist-link"
                    href={artist.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={artist.name}
                  >
                    {artist.name}
                  </a>
                </span>
              ))
            ) : (
              <span className="spotify-artist-link">
                {spotify.artist}
              </span>
            )}
          </div>
        </div>
      </div>

      {duration > 0 && (
        <>
          <div
            className="spotify-progress"
            role="progressbar"
            aria-label="Şarkı ilerlemesi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <div
              className="spotify-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="spotify-time">
            <span>{formatTime(displayedElapsed)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </>
      )}
    </section>
  );
}
