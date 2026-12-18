<div align="center">

<img src="./public/og-image.jpg" alt="Christmas Gift Exchange 2026 — Double Gifts, Double Joy" width="760" />

# 🎄 Christmas Gift Exchange 2026

**Double Gifts – Double Joy** · *An interactive, storybook-style Christmas party invitation & RSVP web app*

[**🌐 Live Demo →**](https://christmas-gift-exchange-2026-gamma.vercel.app)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://christmas-gift-exchange-2026-gamma.vercel.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Zero Framework](https://img.shields.io/badge/UI-Vanilla_TS_%2B_SVG-e0283c?style=flat-square)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f855a?style=flat-square)](./LICENSE)

</div>

---

Forget boring group-chat polls and static calendar links. **Christmas Gift Exchange 2026** turns your holiday get-together into a playful, tactile web experience your friends will actually enjoy tapping through — from a mischievous "Bận mất rồi" decline button that refuses to let friends bail, to a nostalgic Year-in-Review reel with background music, interactive food & cafe voting, 3D-tilting secret gift boxes, and a holographic boarding pass ready to screenshot and share.

Everything runs on **zero frontend frameworks** — just crisp vanilla TypeScript, hand-crafted SVG illustrations, CSS View Transitions, and an optional Vercel + Supabase backend for collecting RSVPs and viewing live host stats at `#thongke`.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/invite.jpg" alt="Interactive Christmas Invitation Screen" />
      <br />
      <sub><b>Playful Invite Hero</b> · Custom SVG cabin, lights &amp; playful CTA</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/memories.jpg" alt="Year-in-Review Memory Slideshow" />
      <br />
      <sub><b>Year-in-Review Reel</b> · Story-style slideshow, album grid &amp; BGM</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/food.jpg" alt="Dinner Venue Picker" />
      <br />
      <sub><b>Dinner &amp; Cafe Voting</b> · Multi-pick cards with fly-to-gift animation</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/summary-dusk.jpg" alt="Boarding Pass Summary in Dusk Mode" />
      <br />
      <sub><b>Boarding Pass &amp; Dusk Mode</b> · Shareable ticket in dark festive theme</sub>
    </td>
  </tr>
</table>

---

## ✨ Highlights

- **Playful Invitation Hook** — Clicking *"Bận mất rồi"* shrinks the decline button, enlarges the accept button, and cycles through cute meme reactions until friends give in.
- **Year-in-Review Memory Gallery** — Story-style auto-advancing slideshow with Ken Burns motion, swipe/tap/keyboard navigation, floating heart bursts, full album grid view, and smooth fade-in/fade-out background music.
- **Interactive Date & Venue Voting** — December 2026 calendar with witty toast nudges on locked early dates, multi-select dinner (**Tăng 1**) and coffee (**Tăng 2**) cards, plus custom venue input with fly-to-badge animations.
- **Rules & 3D Gift Checklist** — Clear gift-exchange rules paired with a draggable 3D double-gift viewer and readiness toggles for both secret gifts.
- **Holographic Boarding Pass** — Generates a personalized ticket summary with one-click clipboard copy for effortless group-chat sharing.
- **Daylight & Dusk Themes** — Instant toggle between warm holiday paper mode and cozy dark Dusk mode, plus snow animation controls.
- **Private Host Dashboard (`#thongke`)** — Passcode-protected view showing total confirmed guests, top voted dates/venues, individual guest cards with delete confirmation, and one-click CSV export (`thong-ke-noel-2026.csv`).

---

## 🧭 User Journey

```text
Invite Hero ─▶ Welcome ─▶ Year in Review ─▶ The Plan (Date & Name)
                                                   │
Boarding Pass ◀─ 3D Gifts ◀─ Gift Rules ◀─ Cafe ◀─ Dinner
```

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | TypeScript, Vite, CSS Custom Properties, View Transitions API, Custom Inline SVGs |
| **Audio & Motion** | HTML5 Audio fade controller, Web Animations API, `prefers-reduced-motion` support |
| **Backend (Optional)** | Vercel Serverless Functions (`api/rsvp.ts`) + Supabase RPC |
| **Analytics** | `@vercel/analytics` |

---

## 📁 Project Structure

```text
├── api/
│   └── rsvp.ts                 # Vercel serverless proxy for Supabase RPCs
├── docs/
│   └── screenshots/            # App preview screenshots for documentation
├── public/
│   ├── audio/bgm.mp3           # Background music track
│   └── images/                 # Venue cards, meme GIFs, and memory reel assets
├── src/
│   ├── controllers/            # Interactive controllers (memories reel, host stats)
│   ├── data/                   # Event config, dates, venues, and Vietnamese copy
│   ├── utils/                  # Date formatting, HTML escaping, and UI effects
│   ├── views/                  # Pure HTML view renderers for each wizard step
│   ├── app.ts                  # Application shell, hash routing & step orchestrator
│   ├── bgMusic.ts              # Background music player with smooth volume fades
│   ├── christmasStage.ts       # Watercolor-style cabin SVG, snow & double-gift art
│   ├── icons.ts                # Lightweight inline SVG icon registry
│   ├── main.ts                 # Entry point
│   ├── memories.ts             # Slideshow slides & album grid configuration
│   ├── sheetSync.ts            # RSVP sync client & CSV exporter
│   ├── style.css               # Design tokens, animations & responsive styles
│   ├── types.ts                # Shared TypeScript interfaces
│   └── xmasFrame.ts            # Decorative corner pine, string lights & gift frame
└── vercel.json                 # SPA rewrite rules excluding /api/*
```

---

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run build` | Typecheck and bundle production assets into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## ☁️ Optional Backend Setup (Vercel + Supabase)

The invitation works completely standalone out of the box. To persist RSVPs and unlock the `#thongke` host dashboard, copy `.env.example` to `.env` and configure your Supabase project:

```env
# Frontend direct Supabase connection (used locally or as fallback)
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=

# Server-side Supabase connection for Vercel Serverless proxy (/api/rsvp)
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
```

Expected Supabase RPC functions:
- `submit_christmas_2026_rsvp` — Upserts a guest RSVP by `p_submission_id`
- `get_christmas_2026_rsvps` — Validates `p_passcode` and returns saved RSVPs
- `delete_christmas_2026_rsvp` — Validates `p_passcode` and deletes an entry by `p_id`

---

## 🎨 Customization

| What to Customize | Where to Edit |
| :--- | :--- |
| **Event dates, venues, time slots & copy** | [`src/data/eventConfig.ts`](./src/data/eventConfig.ts) |
| **Memory slideshow & album groups** | [`public/images/memories/`](./public/images/memories) & [`src/memories.ts`](./src/memories.ts) |
| **Background music track** | [`public/audio/bgm.mp3`](./public/audio/bgm.mp3) |
| **Site domain & social meta tags** | [`index.html`](./index.html), [`public/robots.txt`](./public/robots.txt), [`public/sitemap.xml`](./public/sitemap.xml) |

---

## 📄 License

Distributed under the [MIT License](./LICENSE).
