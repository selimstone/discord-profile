# Discord Profile

Lanyard API tarafından desteklenen kişisel Discord profil sitesi.

🌐 **Canlı demo:** https://discord-profile-tau.vercel.app/

[English](README.md) · [Deutsch](README.de.md) · **Türkçe**

## Özellikler

- Gerçek zamanlı Discord çevrimiçi durumu ve presence bilgisi
- Özel profil banner'ı ve avatar
- Discord hesap rozetleri ve üyelik tarihi
- Spotify dinleme etkinliği, parça/sanatçı/albüm bağlantıları ve ilerleme bilgisi
- O anda oynanan oyun etkinliği
- Duyarlı profil kartı tasarımı

## Teknolojiler

Next.js, React, TypeScript, CSS, Lanyard API, Spotify Web API ve Vercel.

## Mimari ve veri akışı

```mermaid
flowchart LR
    Browser[Ziyaretçinin tarayıcısı] --> UI[Next.js profil sayfası]
    UI -->|İlk presence isteği| REST[Lanyard REST API]
    UI -->|Abonelik, heartbeat ve yeniden bağlanma| WS[Lanyard WebSocket]
    REST -->|Discord durumu ve etkinlik| UI
    WS -->|Canlı presence güncellemeleri| UI
    UI -->|Profil, oyun ve Spotify bilgilerini göster| Browser
    UI -->|GET /api/spotify/track/:id| Route[Next.js API route]
    Route -->|Client credentials token| Auth[Spotify Accounts API]
    Route -->|Parça metaverisi| Spotify[Spotify Web API]
    Spotify --> Route
    Route --> UI
```

Tarayıcı, Lanyard'dan ilk durumu alır ve ardından canlı WebSocket güncellemelerine abone olur. Spotify parça bilgisi Next.js API route'u üzerinden alınır; Spotify kimlik bilgilerini sunucu tarafında `.env.local` içinde tutun ve istemci koduna koymayın.

## Ortam değişkenleri

Proje kökünde `.env.local` oluşturun:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```
