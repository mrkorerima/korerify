# Korerify 2.0 — Universal Music Discovery, YouTube & Karaoke Player

A private, local-first personal music application inspired by Spotify Premium, engineered for macOS Ventura (13.0+) on Intel & Apple Silicon. Features offline local audio playback, universal multi-source search, official YouTube Data API v3 & IFrame Player integration, and word-synchronized Karaoke lyrics — with zero subscriptions, zero ads, and complete local privacy.

---

## 1. What's New in Korerify 2.0

### Universal Multi-Source Search Engine
- **Modular Provider Adapters** (`src/services/searchProviders.ts`):
  - **Local Library Provider**: Searches imported tracks, artists, albums, album artists, and genres with diacritic-folding (`Frédéric` ↔ `frederic`, `Prélude` ↔ `prelude`).
  - **Free Audio Catalog Provider**: Searches curated Public Domain & Creative Commons tracks.
  - **YouTube Music Provider**: Queries YouTube Data API v3 through a private local server middleware (`/api/youtube/search`), or provides an official YouTube search fallback link when unconfigured.
  - **Lyrics Database Provider**: Searches locally cached lyrics text/titles and LRCLIB's database (`/api/search`).
- **7 Search Filters**: `All`, `Songs`, `Artists`, `Albums`, `YouTube`, `Free Audio`, and `Lyrics Available`.
- **Version Distinction**: Automatically labels `Live`, `Remix`, `Instrumental`, and `Cover` versions alongside exact-match prioritization and clear source tags (`Local Audio`, `Free Online Audio`, `YouTube Video`).

### Official YouTube Integration (Policy-Compliant)
- **Private Local API Middleware** (`server/youtubeApi.ts`): Keeps `YOUTUBE_API_KEY` strictly in `.env.local` (never stored in frontend bundles or IndexedDB), with 10-minute in-memory caching and quota-aware error reporting.
- **Official YouTube IFrame Player** (`src/components/player/YouTubePlayer.tsx`):
  - Plays embeddable music videos directly inside Korerify with standard YouTube controls, branding, and captions (`cc_load_policy=1`).
  - Complies with YouTube's minimum viewport rules (`>= 200x200px` whether expanded in Now Playing or docked at bottom-right).
  - Strictly separates YouTube playback from native HTML5 Audio (`audioEngine.pause()` when starting YouTube; closes YouTube player when switching to local/free audio so two sources never overlap).
  - Never extracts audio streams, never downloads YouTube media, and never puts YouTube entries into the local `audioBlobs` store.

### Synchronized Lyrics & Karaoke Mode
- **LRCLIB Auto-Lookup + Local Cache**: Automatically matches track title, artist, album, and duration against `lrclib.net/api` and caches results in IndexedDB (`db.lyrics`). Displays an honest unavailable/instrumental notice when no match exists.
- **File & Manual Import**: Import `.lrc` (standard & enhanced word-level `<mm:ss.xx>`), `.srt` subtitles, or plain `.txt` lyrics.
- **Karaoke Visual Experience** (`src/components/lyrics/LyricsViewer.tsx` & `src/views/LyricsView.tsx`):
  - Progressive word-level karaoke highlighting and active line glow.
  - Click any lyric line to seek immediately to its timestamp.
  - Persistent per-track synchronization offset adjuster (`-0.1s` / `+0.1s` / Reset).
  - Persistent display preferences: Text Size (`small` / `medium` / `large` / `XL`), Line Spacing (`compact` / `normal` / `relaxed`), Theme (`Dynamic` / `Dark` / `Light`), Auto-Scroll toggle, Active Glow toggle, and Fullscreen Karaoke mode (`Esc` to exit).
- **Upgraded Now Playing Modal**: Toggle seamlessly between **Artwork / Video**, **Lyrics**, and **Karaoke** views (keeping YouTube video visible side-by-side during Lyrics/Karaoke mode).

---

## 2. Launching Korerify 2.0 on macOS Ventura

### Prerequisites
- macOS Ventura (13.0+) or newer (Intel MacBook Pro or Apple Silicon).
- Node.js v18+ (verified on Node v24).
- Modern browser (Chrome, Safari, Edge, or Firefox).

### Step-by-Step Launch
1. Open **Terminal** and navigate to the project directory:
   ```bash
   cd /Users/elsh/Desktop/project/Korerify
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Configure YouTube Data API v3 in `.env.local` (see Section 3 below).
4. Start the development server (includes the private `/api/youtube/*` local endpoint):
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173/` in your browser.

*(For a production build preview: run `npm run build && npm run preview` and open `http://localhost:4173/`.)*

---

## 3. Optional: YouTube Data API v3 Setup

Korerify works completely without an API key (providing a direct official YouTube search button). To enable embedded YouTube search results inside Search view:

1. Visit [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services > Library**, search for **YouTube Data API v3**, and click **Enable**.
3. Go to **APIs & Services > Credentials**, click **+ Create Credentials > API key**, and restrict the key to **YouTube Data API v3**.
4. Copy `.env.local.example` to `.env.local` (already git-ignored):
   ```bash
   cp .env.local.example .env.local
   ```
5. Add your key to `.env.local`:
   ```env
   YOUTUBE_API_KEY=your_api_key_here
   ```
6. Restart `npm run dev`. Check **Settings & Storage > YouTube Data API v3 Integration** to confirm `API Key Configured`.

---

## 4. Verification & Testing

- **TypeScript & Production Bundle**:
  ```bash
  npm run build
  ```
- **Audio Asset & Backup Schema Check**:
  ```bash
  node scripts/verify_app.js
  ```

---

## 5. Architecture Overview

```
server/
└── youtubeApi.ts       # Private local middleware for /api/youtube/status & /api/youtube/search
src/
├── types/              # Schemas for Track, TrackLyrics, UniversalSearchResult, YouTube items
├── db/
│   ├── index.ts        # Dexie v2 schema (tracks, audioBlobs, covers, playlists, history, lyrics)
│   └── operations.ts   # CRUD, smart playlists, lyrics caching/offset persistence, v2 JSON backup
├── services/
│   ├── audioEngine.ts  # HTML5 Audio + Web Audio API AnalyserNode
│   ├── youtubeService.ts # Official YouTube IFrame API loader & /api/youtube client
│   ├── lyricsParser.ts # Standard LRC, Enhanced word-sync LRC, SRT, and plain text parsers
│   ├── lyricsService.ts # LRCLIB matching + IndexedDB lyrics caching + custom import
│   ├── searchProviders.ts # Local, Free Catalog, YouTube, and Lyrics provider adapters
│   ├── metadataParser.ts # ID3/Vorbis/MP4 tag + artwork extraction
│   └── discoveryService.ts # Offline Public Domain & CC audio catalog
├── context/
│   ├── PlayerContext.tsx # Mutual exclusion & unified controls for Local Audio + YouTube + Lyrics
│   └── LibraryContext.tsx # Library, playlists, likes, and folder import pipeline
├── components/
│   ├── common/         # Resilient <AlbumArt> with gradient fallback
│   ├── lyrics/         # LyricsViewer (karaoke sync) & LyricsImportModal (.lrc/.srt/.txt)
│   ├── player/         # YouTubePlayer, NowPlayingModal, AudioVisualizer, QueueModal
│   ├── layout/         # Sidebar, TopBar, BottomPlayer, RightPanel
│   └── library/        # TrackRow, TrackContextMenu, MetadataEditModal, DropZone
└── views/              # Home, Search, Discover, Library, Liked, Albums, Artists, Playlists, History, Lyrics, Settings
```
