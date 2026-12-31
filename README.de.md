# Discord Profile

Eine persönliche Discord-Profilwebsite auf Basis der Lanyard-API.

🌐 **Live-Demo:** https://discord-profile-tau.vercel.app/

[English](README.md) · [Türkçe](README.tr.md) · **Deutsch**

## Funktionen

- Discord-Online-Status und Presence in Echtzeit
- Individuelles Profilbanner und Avatar
- Discord-Kontobadges und Mitglied-seit-Datum
- Spotify-Höraktivität, Links zu Titeln/Künstlern/Alben und Wiedergabefortschritt
- Anzeige der aktuell gespielten Spiele
- Responsives Profilkarten-Design

## Technologien

Next.js, React, TypeScript, CSS, Lanyard API, Spotify Web API und Vercel.

## Architektur und Datenfluss

```mermaid
flowchart LR
    Browser[Besucher-Browser] --> UI[Next.js-Profilseite]
    UI -->|Erste Presence-Abfrage| REST[Lanyard REST API]
    UI -->|Subscribe, Heartbeat, Reconnect| WS[Lanyard WebSocket]
    REST -->|Discord-Status und Aktivitäten| UI
    WS -->|Live-Presence-Updates| UI
    UI -->|Profil, Spiel und Spotify-Aktivität darstellen| Browser
    UI -->|GET /api/spotify/track/:id| Route[Next.js API-Route]
    Route -->|Client-Credentials-Token| Auth[Spotify Accounts API]
    Route -->|Track-Metadaten| Spotify[Spotify Web API]
    Spotify --> Route
    Route --> UI
```

Der Browser lädt den Anfangsstatus von Lanyard und abonniert anschließend Live-Updates per WebSocket. Spotify-Trackdaten werden über die Next.js-API-Route abgerufen. Spotify-Zugangsdaten müssen serverseitig in `.env.local` bleiben und dürfen nicht im Browsercode offengelegt werden.

## Umgebungsvariablen

Erstelle im Projektstamm eine Datei `.env.local`:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```
