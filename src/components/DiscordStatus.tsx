
import type { DiscordStatus as Status } from "@/types/discord";

interface DiscordStatusProps {
  status?: Status;
}

export default function DiscordStatus({
  status = "offline",
}: DiscordStatusProps) {
  return (
    <span
      className={`discord-status ${status}`}
      role="img"
      aria-label={`Discord status: ${status}`}
      title={`Discord: ${status}`}
    >
      {status === "dnd" && (
        <span className="discord-status-symbol dnd-symbol" />
      )}

      {status === "offline" && (
        <span className="discord-status-symbol offline-symbol" />
      )}

      {status === "idle" && (
        <span className="discord-status-symbol idle-symbol" />
      )}
    </span>
  );
}
