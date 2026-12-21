
import type { DiscordStatus as Status } from "@/types/discord";

interface DiscordStatusProps {
  status?: Status;
}

const statusLabels: Record<Status, string> = {
  online: "Online",
  idle: "Idle",
  dnd: "Do Not Disturb",
  offline: "Offline",
};

const statusColors: Record<Status, string> = {
  online: "#23a55a",
  idle: "#f0b232",
  dnd: "#f23f43",
  offline: "#747f8d",
};

export default function DiscordStatus({
  status = "offline",
}: DiscordStatusProps) {
  const currentStatus: Status =
    status in statusLabels ? status : "offline";

  const maskId = `discord-status-mask-${currentStatus}`;

  return (
    <span
      className={`discord-status ${currentStatus}`}
      role="img"
      aria-label={`Discord status: ${statusLabels[currentStatus]}`}
      tabIndex={0}
    >
      <svg
        className="discord-status-svg"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <circle cx="12" cy="12" r="12" fill="#fff" />

            {currentStatus === "dnd" && (
              <rect
                x="3"
                y="9"
                width="18"
                height="6"
                rx="3"
                fill="#000"
              />
            )}

            {currentStatus === "idle" && (
              <circle
                cx="6"
                cy="6"
                r="9"
                fill="#000"
              />
            )}

          </mask>
        </defs>

        <circle
          cx="12"
          cy="12"
          r="12"
          fill={statusColors[currentStatus]}
          mask={`url(#${maskId})`}
          className="discord-status-circle"
        />
      </svg>

      <span className="discord-tooltip">
        {statusLabels[currentStatus]}
        <span className="discord-tooltip-arrow" />
      </span>
    </span>
  );
}
