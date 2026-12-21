
"use client";

import { useState } from "react";

interface ProfileBannerProps {
  bannerUrl?: string;
}

export default function ProfileBanner({
  bannerUrl = "/images/banner.jpg",
}: ProfileBannerProps) {
  const [imageError, setImageError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="discord-banner">
      {!imageError && (
        <img
          src={bannerUrl}
          alt="Discord profile banner"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setImageError(true)}
          style={{
            opacity: loaded ? 1 : 0,
            transition: "opacity 0.35s ease",
          }}
        />
      )}
    </div>
  );
}
