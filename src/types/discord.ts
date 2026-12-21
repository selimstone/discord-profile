export type DiscordStatus = "online" | "idle" | "dnd" | "offline";

export interface DiscordUser {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  display_name?: string | null;
  global_name?: string | null;
  public_flags?: number;
  avatar_decoration_data?: {
    asset: string;
    sku_id?: string;
    expires_at?: string | null;
  } | null;
}

export interface ActivityTimestamps {
  start?: number;
  end?: number;
}

export interface ActivityAssets {
  large_image?: string;
  large_text?: string;
  small_image?: string;
  small_text?: string;
}

export interface DiscordActivity {
  name: string;
  type: number;
  application_id?: string;
  details?: string;
  state?: string;
  timestamps?: ActivityTimestamps;
  assets?: ActivityAssets;
  buttons?: string[];
}

export interface SpotifyData {
  album: string;
  album_art_url: string;
  artist: string;
  song: string;
  timestamps?: ActivityTimestamps;
  track_id: string;
}

export interface LanyardPresence {
  discord_user: DiscordUser;
  discord_status: DiscordStatus;
  activities: DiscordActivity[];
  listening_to_spotify: boolean;
  spotify: SpotifyData | null;
  active_on_discord_desktop?: boolean;
  active_on_discord_mobile?: boolean;
  kv?: Record<string, string>;
}

export interface LanyardResponse {
  success: boolean;
  data: LanyardPresence;
}