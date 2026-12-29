"use client";

import { useEffect, useState } from "react";
import type { LanyardPresence, LanyardResponse } from "@/types/discord";

const DISCORD_ID = "481126076970434562";

export function useLanyard() {
  const [presence, setPresence] = useState<LanyardPresence | null>(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let heartbeat: ReturnType<typeof setInterval> | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let reconnectAttempt = 0;
    let active = true;

    async function fetchInitialData() {
      try {
        const response = await fetch(
          `https://api.lanyard.rest/v1/users/${DISCORD_ID}`,
          { signal: AbortSignal.timeout(10_000) }
        );

        const result: LanyardResponse = await response.json();

        if (!result.success) {
          throw new Error("Lanyard verisi alınamadı.");
        }

        if (active) {
          setPresence(result.data);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Discord profiline bağlanılamadı.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitialData();

    function connectSocket() {
      if (!active) return;
      socket = new WebSocket("wss://api.lanyard.rest/socket");

      socket.onopen = () => {
        if (active) {
          reconnectAttempt = 0;
          setConnected(true);
        }
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          // Lanyard HELLO
          if (message.op === 1) {
            const interval = message.d.heartbeat_interval;

            socket?.send(
              JSON.stringify({
                op: 2,
                d: {
                  subscribe_to_id: DISCORD_ID,
                },
              })
            );

            if (heartbeat) clearInterval(heartbeat);
            heartbeat = setInterval(() => {
              if (socket?.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ op: 3 }));
              }
            }, interval);
          }

          // Presence update
          if (message.op === 0 && message.d) {
            if (active) {
              setPresence(message.d as LanyardPresence);
              setError(null);
              setLoading(false);
            }
          }
        } catch {
          if (active) setError("Discord verisi okunamadı.");
        }
      };

      socket.onerror = () => {
        if (active) {
          setConnected(false);
          setError("WebSocket bağlantısında hata oluştu.");
        }
      };

      socket.onclose = () => {
        if (!active) return;
        setConnected(false);
        if (heartbeat) clearInterval(heartbeat);
        heartbeat = null;
        reconnectAttempt += 1;
        const delay = Math.min(30_000, 1_000 * 2 ** Math.min(reconnectAttempt - 1, 5));
        reconnectTimer = setTimeout(connectSocket, delay);
      };
    }

    connectSocket();

    return () => {
      active = false;

      if (heartbeat) clearInterval(heartbeat);
      if (reconnectTimer) clearTimeout(reconnectTimer);

      socket?.close();
    };
  }, []);

  return {
    presence,
    loading,
    connected,
    error,
  };
}