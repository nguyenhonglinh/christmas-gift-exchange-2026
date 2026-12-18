# Christmas Gift Exchange 2026

Interactive, mobile-first invitation web app for a Christmas gift exchange party — built with vanilla TypeScript, Vite, and custom SVG illustrations.

## Features

- **Playful Invitation Flow**: Interactive invite card, welcome screen, date & time slot picker, dinner & cafe spot voting, rules overview, 3D gift checklist, and shareable boarding-pass summary.
- **Year-in-Review Gallery**: Auto-advancing memory slideshow with Ken Burns transitions, swipe/tap navigation, grid album view, and background music player with smooth fade-in/out.
- **Light & Dusk Themes**: Toggle between warm daytime paper and festive dusk mode, plus snow animation controls.
- **Optional RSVP Sync**: Serverless proxy (`/api/rsvp` for Vercel) backed by Supabase RPC functions, with direct-Supabase fallback for local development.
- **Private Host Stats (`#thongke`)**: Passcode-protected dashboard with vote tallies, guest cards, delete confirmation, and CSV export (`thong-ke-noel-2026.csv`).
- **Google Apps Script Template**: Standalone `google-apps-script.gs` script for syncing RSVPs directly to a Google Sheet.

## Tech Stack

- **Frontend**: TypeScript, Vite, CSS Custom Properties, View Transitions API
- **Backend (Optional)**: Vercel Serverless Functions (`api/rsvp.ts`) + Supabase RPC, or Google Apps Script
- **Analytics**: `@vercel/analytics`

## Project Structure

```text
├── api/
│   └── rsvp.ts                 # Vercel serverless proxy for Supabase RPCs
├── public/
│   ├── audio/bgm.mp3           # Background music track
│   └── images/                 # Spot photos, memes, and memory placeholders
├── src/
│   ├── controllers/            # Interactive step controllers (memories, stats)
│   ├── data/                   # Event configuration, venues, copy & constants
│   ├── utils/                  # Formatting, sanitization, and DOM effects
│   ├── views/                  # Pure HTML view renderers for each step
│   ├── app.ts                  # Main application shell and wizard router
│   ├── bgMusic.ts              # Background audio controller
│   ├── christmasStage.ts       # Custom SVG cabin, falling snow, and gift art
│   ├── icons.ts                # Inline SVG icon set
│   ├── main.ts                 # Application entry point
│   ├── memories.ts             # Slideshow & album data
│   ├── sheetSync.ts            # RSVP API client & CSV exporter
│   ├── style.css               # Design tokens, animations & responsive layout
│   ├── types.ts                # Shared TypeScript types
│   └── xmasFrame.ts            # Festive corner pine, lights & gift frame SVG
├── google-apps-script.gs       # Optional Google Sheets webhook handler
└── vercel.json                 # SPA rewrite rules excluding /api/*
```

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173/ in your browser.

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run typecheck` — Run TypeScript strict type checking (`tsc --noEmit`)
- `npm run build` — Typecheck and build production assets to `dist/`
- `npm run preview` — Preview the production build locally

## Optional Backend Configuration

Copy `.env.example` to `.env` if you want to enable RSVP persistence and `#thongke` host statistics:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` — Frontend Supabase connection (used locally or as fallback)
- `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` — Vercel Serverless proxy (`/api/rsvp`) Supabase connection

Expected Supabase RPC functions:
- `submit_christmas_2026_rsvp`
- `get_christmas_2026_rsvps`
- `delete_christmas_2026_rsvp`

### Google Sheets (Alternative)

To use `google-apps-script.gs`, create a Google Apps Script project, set `SPREADSHEET_ID` in **Project Settings → Script Properties**, and deploy it as a Web App.

## Customization

- **Dates, Venues & Copy**: Edit `src/data/eventConfig.ts`
- **Memories Slideshow**: Replace sample images (`m01`–`m30`) in `public/images/memories/` and update `src/memories.ts`
- **Domain & SEO**: Replace `https://example.com/` in `index.html`, `public/robots.txt`, and `public/sitemap.xml`
- **Background Music**: Replace `public/audio/bgm.mp3` with your preferred track

## License

[MIT](./LICENSE)
