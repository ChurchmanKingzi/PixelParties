# Pixel Parties TCG — Online Multiplayer Simulator

A real-time online multiplayer Trading Card Game simulator built with Node.js, Express, Socket.io, and SQLite.

## Quick Start (Local)

```bash
npm install
node server.js
```

Then open **http://localhost:3000** in your browser.

## Deploy to Render

1. Push this project to a GitHub repository
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node server.js`
   - **Environment:** Node
   - (Optional) set `NODE_ENV=production` to disable the dev file-watcher.
5. Deploy!

> The front-end is pre-compiled from `public/*.jsx` to `public/dist/*.js`
> by `scripts/build.js` (using the vendored Babel in `scripts/vendor/`).
> `npm run build` does this once; `node server.js` also builds at startup
> and, outside production, watches the sources for edit-and-refresh dev.

> **Note:** The SQLite database (`data/pixel-parties.db`) is stored on disk.
> On Render's free tier, the disk resets on redeploy. For persistent data,
> upgrade to a paid plan with a persistent disk, or swap SQLite for PostgreSQL.

## Project Structure

```
pixel-parties/
├── server.js          # Express + Socket.io + SQLite backend
├── package.json       # Dependencies
├── db.js              # Database abstraction (libsql — local SQLite or Turso)
├── public/
│   ├── index.html     # Entry point (loads React + Socket.io)
│   ├── style.css      # Full stylesheet
│   ├── app.jsx        # React frontend (compiled in-browser by Babel)
│   ├── card-render.js # Draws cards at runtime (frame, icons, text, art) — see docs/karten-renderer.md
│   ├── card-image-shim.js # Maps /cards/*.png image sources to the renderer (blob: URLs)
│   ├── potion-deck-clauses.js # Potion Deck rules of Heroes like Chaos-Diamond, Pinta and Kerthwack (one table, read by client and server)
│   ├── deck-rules.js # All deck-building rules (one file, read by the deck editor and the server: deck check at game start, side decking)
│   └── cardgen/       # Sprites, glyph outlines and the art atlas used by the renderer
├── cards/             # No card images any more — cards are drawn in the browser
│   └── effects/
│       ├── _engine.js   # Card effect engine (hooks, chains, game actions)
│       ├── _hooks.js    # Hook points, speed levels, status/buff registries
│       ├── _loader.js   # Card script loader (lazy, cached)
│       ├── _TEMPLATE.js # Scaffold for new card scripts
│       ├── CARD_API.md  # Full API reference for card authors
│       └── *.js         # Individual card effect scripts
├── data/
│   ├── cards.json     # Card database (1,385 cards)
│   ├── card-art/      # Source of the art atlas (native-resolution motifs + index)
│   └── card-render.json # Per-card rendering data (rarity, frame, special cases, skin names)
└── README.md
```

## Creating New Cards

1. Copy `cards/effects/_TEMPLATE.js` to `cards/effects/your-card-name.js`
2. Read `cards/effects/CARD_API.md` for the full API reference
3. Uncomment the flags and handlers you need
4. The engine auto-discovers the file — no registration needed

## Features

### Authentication
- Sign up / Log in with username + password (bcrypt hashed)
- Session-based auth with HTTP-only cookies
- Auto-login on page refresh

### Main Menu
- Play, Edit Deck, View Profile
- Shows username (in chosen color) and ELO rating

### Deck Builder
- Create unlimited decks with full rule enforcement:
  - **Main Deck:** Exactly 60 cards. Max 4 copies of non-Ability cards. No Heroes or Potions.
  - **Heroes:** 3 slots. Starting Abilities auto-fill when a Hero is placed.
  - **Potion Deck:** 0 or 5-15 Potion cards. Max 2 copies each.
  - **Side Deck:** Up to 15 cards of any type, copy limits enforced globally.
- Card browser with cumulative filters (name, effect, type, subtype, archetype, spell schools, starting abilities, level, cost, HP, ATK)
- 4×5 card grid with pagination
- Rename, Save As, Delete, Set Default
- Unsaved changes preserved per-deck when switching during a session
- Left-click to add cards, right-click to remove

### Play (Room Browser)
- Create games (Ranked / Unranked)
- Optional player and spectator passwords
- Browse open games and games in progress
- Automatic deck legality check before joining/creating
- Real-time lobby with Socket.io
- Host gets pop-up notification when opponent joins
- Spectator mode
- Players can swap to spectator role

### Profile
- Custom name color
- Avatar upload
- Cardback upload (validates 750×1050 ratio)
- ELO rating display

## Card Database

The `data/cards.json` file contains all 1,385 cards with:
- name, cardType, subtype, level, hp, atk, cost
- costLabel (optional, Artifacts mit variablen Kosten): the cost as printed — `"4X"`, `"5X"`, `"10X"` or just `"X"`; `cost` stays the number the server calculates with
- effect text, archetype, set ID
- spellSchool1/2 (for non-Hero cards)
- startingAbility1/2 (for Hero/Ascended Hero cards)

## Tech Stack

- **Backend:** Node.js, Express, Socket.io, @libsql/client (SQLite / Turso), bcryptjs
- **Frontend:** React 18 (via CDN), Babel standalone (JSX compilation)
- **Database:** SQLite (file-based, zero config)
- **Real-time:** Socket.io for lobby, rooms, and spectating
