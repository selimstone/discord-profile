"use client";

import ProfileCard from "@/components/ProfileCard";
import { useLanyard } from "@/hooks/useLanyard";

export default function Home() {
  const { presence, loading, connected, error } = useLanyard();

  return (
    <main className="profile-page">
      <div style={{ width: "300px", maxWidth: "100%" }}>
        {loading && !presence ? (
          <div
            style={{
              padding: 24,
              textAlign: "center",
              color: "#a1a1aa",
              fontSize: 13,
            }}
          >
            Loading the Discord profile...
          </div>
        ) : presence ? (
          <ProfileCard presence={presence} />
        ) : (
          <div
            style={{
              padding: 24,
              textAlign: "center",
              color: "#a1a1aa",
              fontSize: 13,
            }}
          >
            {error || "The Discord profile cannot be viewed at the moment."}
          </div>
        )}

      </div>
    </main>
  );
}