# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Friends and people who already know Ming**, checking in on what Ming has been up to lately: games, projects, recent diary entries.
- **People meeting Ming online for the first time** (via Steam, Discord, the Vietnamese localization projects, etc.), using the page as a personal card to find out who Ming is.

Both arrive mostly on phones as well as desktop.

## Product Purpose

A small personal homepage (lmingl.pages.dev): "Trang nhỏ để mọi người biết dạo này tôi đang làm gì." A visit succeeds when the visitor:

1. learns what Ming is doing right now (games, projects, recent entries);
2. can reach Ming or add them as a friend (contact links, Steam/Discord);
3. stays to play: mini games, the terminal, music player, animated ASCII art.

## Positioning

It is Ming's own page, not a template portfolio: live data about Ming (Steam stats synced by workflow, real weather, history), Ming's own hobbies and localization projects, and toys Ming built into it. Personal voice in first person ("Xin chào, tôi là Ming.").

## Operating Context

- Static site deployed on Cloudflare (`wrangler.jsonc`, assets served from repo root, `404.html` for not-found), with one function at `functions/api/bimat.js`.
- Content mostly lives in a large `index.html`; data files `steam.json`, `history.json`, `tracks.js` are refreshed by scripts in `tools/` and GitHub Actions (`steam-sync`, `history`, `backup-index`).
- Installable as a PWA (`manifest.webmanifest`, `sw.js`).

## Capabilities and Constraints

- Sections today: About / where to find me / what I'm doing now; hobbies (recent games, Vietnamese localizations, favorite things, musicians, playlist); play & watch (mini games, photos, numbers, fun facts, QR); diary (recent, a week of mine); FAQ and contact.
- Features: COMBO game corner, animated ASCII art, typed-command terminal, utility bar, music player, color themes, light/dark, live weather, offline browsing, mobile and desktop.
- **Must stay bilingual Vietnamese / English**: every new piece of content ships in both languages (Vietnamese is the default `lang`).
- **Must stay light and fast on phones**, including weaker devices and slow networks.

## Brand Commitments

- Name: **Ming**. First-person, casual, friendly Vietnamese voice.
- Disclaimer stays: fan page, not affiliated with Riot Games.
- ASCII art credits stay: edwardjones7/ascii-art (MIT), shecodesmx/rosa-generativa-python (MIT).

## Evidence on Hand

- Real Steam profile data in `steam.json` (level, games, badges, achievements, recent playtime).
- Images and icons in `images/`, audio in `audio/` and `music/`.
- No testimonials or external endorsements; do not invent any.

## Product Principles

1. Show the real, current Ming: live data and recent activity over static bio text.
2. Make reaching Ming effortless from anywhere on the page.
3. Playfulness is a feature: toys and easter eggs are part of why people stay.
4. Every addition must respect phone performance and both languages.
