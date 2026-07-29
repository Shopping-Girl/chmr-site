# chmr.ca — rebuild

Migration of [CHMR-FM 93.5](https://www.chmr.ca) off Weebly onto Next.js.

CHMR is the campus and community radio station at Memorial University of Newfoundland.
The existing site is a stock Weebly "Cento" theme on a 2012-era jQuery front end.

## Quick start

```bash
npm install
npm run build     # syncs archived media, then builds
npm start         # http://localhost:3000
# or
npm run dev
```

## Layout

```
capture/          Frozen archive of the live Weebly site (Phase 0). Source of truth.
                  89 pages + 127 media files + manifest.json. Committed.
content/          Extracted content (Phase 1) — the site's actual data.
  pages/*.md        14 editorial pages, Markdown + frontmatter
  shows.json        55 programmes merged from the old day-of-week pages
  schedule.json     Live schedule, parsed from the station's Google Sheet
tools/            Capture and extraction scripts (plain Node ESM, no build step)
app/              Next.js App Router
components/       UI — shadcn/ui in components/ui, site components alongside
lib/              Content loading, config, time helpers
public/uploads/   Derived from capture/uploads at build time — NOT committed
```

## Scripts

| Command | What it does |
|---|---|
| `npm run capture` | Re-mirror the live Weebly site into `capture/`. Safe to re-run; `--force` refetches. |
| `npm run content` | Re-run all three extractors into `content/`. |
| `npm run survey` | Diagnostic: how much real content each captured page has. |
| `npm run assets` | Copy `capture/uploads` → `public/uploads`. Runs automatically in `build`. |

## How content flows

The station keeps working in the tools it already uses; the site reads from them.

- **Schedule** — volunteers maintain a Google Sheet. `tools/fetch-schedule.mjs` reads the
  published CSV export, resolves its ambiguous 12-hour times into a real 24-hour grid, and
  merges repeated cells into blocks. Pages revalidate hourly, so edits appear without a deploy.
  (The sheet's `pubhtml` view — the one the old site iframed — is now a JavaScript shell and
  returns no data to a server, which is why the CSV export is used.)
- **Show descriptions** — extracted once from the old day-of-week pages into `content/shows.json`.
  The individual show pages on the Weebly site were empty stubs.
- **Editorial pages** — Markdown in `content/pages/`.

### Known content gaps

Carried over from the old site, and only the station can close them:

- **15 programmes currently on air have no description**, so their pages show a placeholder.
- **16 described programmes no longer appear in the schedule.** They render under
  "Past programmes" on `/shows` rather than being deleted.

`npm run content` reprints both lists.

## The live stream

`components/stream-player.tsx` is a fixed bar in the root layout, so playback survives
navigation.

The station's Icecast server has **no HTTPS endpoint yet**, and browsers block insecure
audio inside a secure page. Until that is fixed the player detects the situation and falls
back to opening the stream in a new tab — which works, because navigation is exempt from
mixed-content rules.

To switch the real in-page player on, set:

```
NEXT_PUBLIC_STREAM_URL=https://stream.chmr.ca/live128
```

No code change needed. **See `StreamAddress.MD`** for the full sysadmin manual covering the
Icecast setup, TLS, DNS and cutover.

## Old URLs

Every Weebly URL ended in `.html`. `next.config.mjs` maps the ones worth keeping to their new
homes (`/about.html` → `/about`, `/monday.html` → `/schedule/monday`, and so on). Scratch
pages, duplicates and empty stubs are deliberately left to 404 — `tools/extract-pages.mjs`
records which and why.

## Design system and IA

The site follows the maroon/cream design system and expanded sitemap in `CHMR_website_brief.md`
(not committed here — see `Knowledge.MD` for a summary). Design tokens live in `app/globals.css`;
navigation and footer structure in `lib/config.ts`. See `Knowledge.MD` → "The redesign (second
pass)" for what's implemented, what's a stub, and the real content/decision gaps that block
further work — those aren't bugs, they're waiting on the station.

## Notes

- TypeScript 7 ships a native compiler without the legacy API Next reaches for, so
  `experimental.useTypeScriptCli` is enabled in `next.config.mjs`.
- Dark mode is class-based via `next-themes`, per shadcn convention.
- `/schedule` renders all seven days into the HTML (`forceMount` on the tab panels) so the
  full week is indexable and works without JavaScript.
