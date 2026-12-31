# Discord Profile

**Read this in: [English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md)**

A personal Discord profile website powered by the Lanyard API.

🌐 **Live Demo:** https://discord-profile-tau.vercel.app/

<p align="center">
  <a href="https://github.com/sponsors/selimstone">
    <img src="https://img.shields.io/badge/Sponsor-Selim%20on%20GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Sponsor on GitHub" />
  </a>
</p>

## Features

- Real-time Discord presence and online status
- Custom Discord profile banner and avatar
- Discord account badges
- Discord member since date
- Spotify listening activity
- Spotify track, artist and album links
- Spotify playback progress
- Currently playing game activity
- Responsive profile card design

## Technologies

- Next.js
- React
- TypeScript
- CSS
- Lanyard API
- Spotify Web API
- Vercel

## Architecture and data flow

```mermaid
flowchart LR
    Browser[Visitor browser] --> UI[Next.js profile page]
    UI -->|Initial presence request| LanyardREST[Lanyard REST API]
    UI -->|Subscribe, heartbeat, reconnect| LanyardWS[Lanyard WebSocket]
    LanyardREST -->|Discord presence and activity| UI
    LanyardWS -->|Live presence updates| UI
    UI -->|Render profile, game, and Spotify activity| Browser
    UI -->|GET /api/spotify/track/:id| TrackRoute[Next.js API route]
    TrackRoute -->|Client-credentials access token| SpotifyAuth[Spotify Accounts API]
    TrackRoute -->|Track metadata| SpotifyAPI[Spotify Web API]
    SpotifyAPI --> TrackRoute
    TrackRoute -->|Track details| UI
```

Presence is read from Lanyard in the browser: the page obtains an initial state and then subscribes for live updates. Spotify track metadata is fetched through the Next.js API route, which uses server-side Spotify credentials; keep those credentials in `.env.local` and never expose them in browser code.

## Environment Variables

Create a `.env.local` file in the project root:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```
