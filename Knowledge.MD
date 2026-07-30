# Project knowledge — everything needed to pick this up on another machine

Migration of **CHMR-FM 93.5** (chmr.ca), the campus and community radio station at Memorial
University of Newfoundland, off **Weebly** onto **Next.js**.

This document is the handover. `README.md` covers day-to-day use; this covers *why things
are the way they are*, what lives outside the repo, and what is still unfinished.

## The redesign (second pass)

A second brief — `CHMR_website_brief.md` (and the accompanying UI guide, design mockups and
content workbook, not committed to this repo) — specified a full maroon/cream design system, a
richer content model (Show/Timeslot/Episode/Article/Person, roles, forms), and a new information
architecture. That system is now implemented on top of the Phase 0/1 pipeline described below:

- **Design tokens** (`app/globals.css`) — the brief's exact hex palette, type scale and spacing,
  mapped onto the existing shadcn CSS variables so every component picked it up automatically.
  System Helvetica stack, no web font.
- **Global chrome** — header (7-item nav, search, Donate, Listen Live), the player bar (now backed
  by `components/stream-provider.tsx` so the header's mobile LIVE button and the bottom bar share
  one `<audio>` element instead of double-playing), footer, and a real cookie banner
  (`components/cookie-banner.tsx` — nothing non-essential is set before a choice is made).
- **Schedule recruitment** — "Mixed Bag" blocks render as "Slot available — apply to host" linking
  to `/get-involved/host-a-show`, with a live-computed open-hours banner
  (`lib/content.ts#scheduleOpenStats`) rather than a hardcoded snapshot. Schedule cells colour-code
  by `Show.type` where known (most shows don't have one yet).
- **New IA** — `/listen`, `/about` (+`/team`, `/alumni`, `/news-department`, `/policies`),
  `/contact`, `/get-involved` (+6 subpages), `/support` (+`donate`, `sponsor`, `sponsors`,
  `supporters`, `shop`), `/events`, `/search`, `/media-portal`, `/open-door/tip`, and draft
  `/privacy` `/cookies` `/accessibility` `/terms`. Old flat routes 301 to their new nested homes
  (`next.config.mjs`) — including a redirect generated per-show from `content/shows.json`, so a
  rename only needs updating in one place.
- **`lib/content.ts#MIGRATED_SLUGS`** — slugs that used to render through the generic
  `app/[slug]/page.tsx` and now have a dedicated route. Their `content/pages/*.md` source stays
  (some dedicated pages still read it via `getPage()`), but the slug no longer appears in the
  sitemap or the generic catch-all, so there's exactly one live URL per page.

**What this pass deliberately did not fabricate** — real blockers stay real blockers, matching
what the station's own (still mostly unfilled) content workbook confirms:

| Gap | Where it shows | Needs |
|---|---|---|
| Stream URL / now-playing metadata | Player bar, on-air block | Stream provider (§7 below, unchanged) |
| Payment processor | `/support/donate` and `/support`'s "Join now" fall back to a pre-filled email instead of checkout | Station manager decision |
| Programmer sponsorship commission rate | `/support` prints 40%; the archive (`advertising.md`) confirms a commission exists but states no rate | Station manager sign-off |
| Sponsorship rates | `/support/sponsor` links the stale 2020 PDF, doesn't invent new numbers | Station manager |
| Show `type`, most descriptions/artwork | Schedule cells render uncoloured; show pages ask hosts directly | ~47 hosts |
| Team photos/bios, Music Director's name, Board membership | `/about/team` | Station manager |
| Legal pages | Drafted against PIPEDA/CASL/ACA per the brief. The on-page "Draft — pending review" banners were removed at the station's request (July 2026); the review itself has **not** happened | Lawyer + board review |
| `/media-portal`, `/support/shop`, podcast feeds, `/members` | Stub "coming later" pages | Phase 4/5 — CMS, storage, editor |

One correction worth flagging: the brief's own content workbook lists role emails as
`news@chmr.ca`-style aliases and claims they're "as printed on chmr.ca/contact" — but the actual
captured `content/pages/contact.md` (this repo's source of truth) has different addresses
(`chmrnewsdirector@gmail.com`, etc.). `lib/config.ts#station.roles` uses what's actually live,
not the workbook's aliases, to avoid misdirecting applications — flag this to the station.

### Light mode only, deliberately

Dark mode (via `next-themes`) was removed outright rather than left as an unaudited fallback —
it was never part of the brief's design system, and it was actively causing confusion in testing
(a browser with OS-level dark mode enabled would silently render the site dark, with none of the
contrast/colour choices in `CHMR_website_brief.md` §2 actually checked against that palette).
`components/theme-provider.tsx` is gone, `app/globals.css` has no `.dark` block, and `html` sets
`color-scheme: light` so native form controls/scrollbars don't go dark either. If dark mode is
ever wanted back, it needs its own design pass against the brief's contrast table — don't just
restore the old `.dark` variables, they were never verified against real content.

### Schedule: real week-grid table, matched to a second reference mockup

`/schedule` got a second mockup pass — a proper week-at-a-glance grid, not a single-day list.
`lib/content.ts#buildWeekGrid()` computes real HTML `<table>` rows from the union of every block's
start time across all seven days, with a real `rowSpan` per show's actual duration — a 3-hour open
slot really does merge into one tall cell, not three separate ones. `components/schedule-view.tsx`
toggles between this (desktop default) and the original day-list (mobile default, and reachable on
desktop via "View as list") — both render in the initial HTML, so the default is pure CSS and only
the toggle itself needs JavaScript, per brief §14 ("no page requires JavaScript to show its main
content").

### Homepage: matched to the reference mockup

The station supplied a rendered screenshot of the intended homepage (from the design mockups
referenced above). It's visibly richer than the first pass: a live "on air now / up next" hero,
a show-card grid, a two-column Open Door band. Rebuilt to match, still real-data-only:

- **`lib/content.ts#getNowAndNext()`** — the current schedule block and the next few, spanning day
  boundaries correctly (a 1am block is stored under the previous day). Powers the homepage hero
  and the player bar's "up next". Nothing here is stream metadata — it's the schedule sheet, which
  is why it can be exact about *what should be* on air even though the station can't yet confirm
  *what actually is* (no metadata endpoint).
- **Open Door injected into the schedule** — the live Google Sheet doesn't list Open Door at all
  (it's tracked as an editorial page, not a Show record). `getScheduleWithLinks()` now splits it
  into Tuesday's and Sunday's open ("Mixed Bag") time using its real, verbatim-sourced airtime.
  Sunday is a genuine exception: its stated 9–9:30pm slot overlaps a real scheduled programme
  ("Jazz Pizzazz(repeat)", 9–10pm per the sheet), so injection is skipped there rather than
  silently overwriting one source with the other — **this conflict needs the station to resolve,
  not a developer guess.**
- **Show visuals** (`lib/show-visuals.ts`) — deterministic colour-gradient placeholders (the
  mockup's five-colour tile system) for the ~40 shows with no artwork yet.
- Sections the mockup shows with fabricated example content (episode titles/dates, Media Portal
  articles, specific events, a "now playing" track) were **not** copied verbatim — those content
  types don't exist yet. Each renders an honest "coming later" or links to the real underlying
  source instead (e.g. real shows instead of invented episodes, a link to `/events` instead of
  three made-up event listings).
- Fixed in passing: an empty, package-less `package-lock.json` had appeared in the *parent*
  directory (outside this repo) and was making Turbopack infer the wrong workspace root, which
  broke `next dev` outright (`next build` was unaffected). Deleted; if `next dev` ever throws
  `Cannot find module` again after `Ready in`, check for that first.

---

## 1. Get it running

```bash
git clone https://github.com/Shopping-Girl/chmr-site.git
cd chmr-site
npm install
npm run build      # syncs archived media into public/, then builds
npm start          # http://localhost:3000
```

For development: `npm run dev`.

### Requirements

| Tool | Version used | Notes |
|---|---|---|
| Node | **24.5.0** | Node 20+ should work; 24 is what it was built and verified on |
| npm | 11.5.1 | |
| git | 2.48 | |

No database, no API keys, no external services are required to build or run the site.
It is entirely static/SSG. **The repo contains no secrets.**

Nothing is Windows-specific — it was developed on Windows 11 but there are no platform
dependencies. All tooling is plain Node ESM.

---

## 2. Repo layout

```
capture/          Frozen archive of the live Weebly site. THE SOURCE OF TRUTH. Committed.
                  89 pages + 127 media files + manifest.json  (61.6 MB)
content/          Extracted content — what the site actually renders
  pages/*.md        14 editorial pages (Markdown + frontmatter)
  shows.json        55 programmes, merged from the old day-of-week pages
  schedule.json     Weekly schedule, parsed from the station's Google Sheet
tools/            Capture + extraction scripts (plain Node ESM, no build step)
app/              Next.js App Router
components/       UI — shadcn/ui in components/ui/, site components alongside
lib/              Content loading, station config, time helpers
public/uploads/   DERIVED from capture/uploads at build time — .gitignored
StreamAddress.MD  Sysadmin manual for the live stream (see §7)
```

### Why `public/uploads` is not committed

It is a byte-for-byte copy of `capture/uploads` (52.9 MB). Committing both would double the
repo for nothing. `tools/sync-assets.mjs` regenerates it and runs automatically as part of
`npm run build`, so deployments reproduce it from the archive.

**Consequence:** a fresh clone has no `public/uploads` until you run `npm run build` or
`npm run assets`. If images 404 in `npm run dev` on a fresh clone, that is why.

---

## 3. The content pipeline

```
      live Weebly site                Google Sheet (volunteers edit this)
             │                                    │
   tools/capture.mjs                   tools/fetch-schedule.mjs
             │                                    │
             ▼                                    ▼
        capture/  ──►  tools/extract-pages.mjs  ──►  content/pages/*.md
                  ──►  tools/extract-shows.mjs  ──►  content/shows.json
                                                 ──►  content/schedule.json
                                                          │
                                                          ▼
                                                   Next.js (lib/content.ts)
```

| Command | What it does |
|---|---|
| `npm run capture` | Re-mirror the live Weebly site into `capture/`. Idempotent; `--force` refetches. |
| `npm run content` | Re-run all three extractors into `content/`. |
| `npm run survey` | Diagnostic: how much real content each captured page has. |
| `npm run assets` | Copy `capture/uploads` → `public/uploads`. Runs inside `build`. |

`content/` is committed, so you do **not** need to re-run any of this to work on the site.
Re-run the extractors only if you change extraction logic or re-capture.

---

## 4. Decisions that will look wrong if you don't know why

Please read this section before "fixing" any of it.

**The show pages on the old site were empty.** All ~35 of them — literally zero content.
Show descriptions live on the seven day-of-week pages (`monday.html` … `sunday.html`),
formatted `TIME - TIME - Name - description`. That is what `extract-shows.mjs` parses. Of
89 captured pages, **59 are completely empty** and only 14 carry real editorial content.

**The schedule is read from the Sheet's CSV export, not `pubhtml`.** The old site iframes
`.../pubhtml`, which Google now serves as a JavaScript shell — a server-side fetch gets an
empty `#sheets-viewport` and no table. It only works in the old site because the browser runs
Google's JS. `.../pub?...&output=csv` returns real data. Do not "simplify" this back.

**The sheet writes 12-hour times with no AM/PM** ("7:00" appears twice). `to24Hour()` in
`fetch-schedule.mjs` resolves each row to the earliest 24-hour reading still at or after the
previous row, rolling past midnight into hour 24+. Blank cells mean "continues the programme
above", which is how merged cells survive CSV export.

**`/schedule` renders all seven days into the HTML** via `forceMount` on the tab panels.
Radix normally mounts only the active tab, which left the server HTML containing a skeleton
and nothing else. The schedule is the most-searched content on a radio station site, so it
must be indexable and work without JavaScript.

**"Today" is computed in `America/St_Johns`** (`lib/time.ts`). Newfoundland is UTC−3:30.
Using the server's timezone shows the wrong day for part of every day.

**The player degrades on purpose.** There is no HTTPS stream yet, and browsers block
insecure audio inside a secure page. Rather than ship a play button that silently fails, it
detects the insecure URL and renders the new-tab link that *does* work. See §7.

**`"type": "module"` in package.json** — `npm init -y` defaulted to CommonJS and Turbopack
warned on every file.

**`experimental.useTypeScriptCli`** in `next.config.mjs` — TypeScript 7 ships a native
compiler without the legacy API Next reaches for. Without this the build fails outright.

**Dropped pages 404 deliberately.** Scratch pages, duplicates and empty stubs are not
redirected. `tools/extract-pages.mjs` has a `DISCARD` map recording which and why.

---

## 5. Environment variables

Only one, and the site runs without it:

```bash
# .env.local
NEXT_PUBLIC_STREAM_URL=https://stream.chmr.ca/live128
```

Setting this to an **https** URL switches the real in-page player on. Anything else (or
unset) falls back to the current insecure stream as a new-tab link. No code change needed.

---

## 6. External accounts and services

**This is the part that is hardest to recover if lost.** None of it is in the repo.

| Service | What it holds | Identifiers found |
|---|---|---|
| **Weebly** | The old site | user `40417335`, site `515364687485339884` — **credentials not currently held** |
| **easyDNS** | DNS for chmr.ca | NS `nirvana/motorhead/rush.easydns.*` · A → `199.34.228.77` |
| **Email** | Station email | MX → `mx-caprica.easydns.com` — **independent of the website; never touch these records** |
| **Stream host** | Live audio | `192.99.14.49:9005/live128` · `satcom.rfchosting.ca` · Centova Cast · Icecast 2.4.4 |
| **Google Sheets** | The schedule | published ID `2PACX-1vRw7rKAtw8z0W4-4LUD20pHNTiPIZAx73yS5UIGH7YfXbzAkLzjZv65NPf7NvX6oawBXt3Lpmco8By0` |
| **Mailchimp** | Newsletter | `chmr.us17.list-manage.com` · u=`43f866d85a656e6bdb6f9ab21` · id=`cda31aa75e` |
| **Tockify** | Events calendar | submit ID `9d3367269f6a449aa2986d548481a418` |
| **Roomzilla** | Studio booking | `chmr.roomzilla.me` |
| **Google Forms** | Volunteer / events / submissions | `forms.gle/sDhS2HukpHTQmGnJ8` and two embedded form IDs (see `content/pages/`) |
| **Google Analytics** | — | `UA-39299954-1` — **dead**, Universal Analytics shut down July 2023. Needs a new GA4 property. |

Station role contacts are in `content/pages/contact.md`.

### Weebly access

Not currently held. Not needed to build or run anything — the whole site was captured from
the public web. It *is* needed to retrieve archived form submissions, check the Weebly store
for real orders, and eventually cancel the subscription. Recovery runs through the account's
registered email.

---

## 7. The live stream (the one real blocker)

The stream is `http://192.99.14.49:9005/live128` — plain HTTP on a bare IP, Icecast 2.4.4,
128 kbps MP3. An HTTPS site cannot play it in-page.

**`StreamAddress.MD` is a complete sysadmin manual** for standing up a self-hosted stream:
sizing, DNS, Icecast config, TLS via reverse proxy, firewall, encoder setup, metadata,
verification, relay-based cutover, hardening and troubleshooting. Hand it to whoever runs
the broadcast infrastructure.

Two facts from that investigation worth carrying:

- The Icecast `<hostname>` is still the default `example.com`, so directories and tuner apps
  are being told the wrong address.
- **No track metadata is being sent at all**, so any "now playing" feature needs enabling at
  the playout source first — it cannot be added in the website.

---

## 8. What is still unfinished

The site builds, renders and is verified. These remain, and each needs something from the
station rather than from a developer:

| Item | Blocked on |
|---|---|
| Contact, story-tip, accessibility-feedback and music-submission forms | All currently submit via `mailto:` (pre-filled, works today) rather than a server-side handler — needs an email provider choice + API key (Resend/Postmark) to go further |
| Donation | Real checkout. `/support/donate` now captures amount/frequency and emails the station instead of one dead sentence, but still needs a payment processor — see `lib/config.ts#donationLink` |
| Analytics | A new GA4 property ID — the cookie banner (`components/cookie-banner.tsx`) is ready to gate it |
| Tockify events embed | Already embedded at `/events`; confirm the calendar ID is still current |
| Favicon / app icons | The wordmark (`public/chmr-logo.png`) is 5:1 and unusable as a square icon — needs a square mark from the station |
| `/listen/podcasts` | Now an orphan: `/listen` was deleted, so this stub is reachable only from the footer. Either give it a real feed or fold it into `/shows` |
| **~40 show descriptions/types/artwork** | Copy and category (`Show.type`) from each host — schedule colour-coding and show pages both depend on it |
| CMS | Decision pending. Recommended: **Payload** for capability (needs Postgres + S3-compatible storage), or **Keystatic** for zero-infrastructure. **Avoid Decap CMS** — unpatched security issues; Sveltia CMS is its maintained successor. |

Also carried over from the old site and unresolvable without the station:
**16 described programmes no longer appear in the schedule** — cancelled or renamed, nobody
knows which. They render under "Past programmes" on `/shows` rather than being deleted.

---

## 9. Deploying

Static/SSG throughout, so anything that runs Next 16 works. Vercel or Cloudflare Pages are
the obvious choices.

- **Build command:** `npm run build` (syncs assets from the archive first)
- **Node version:** 20+, 24 preferred
- **Env vars:** `NEXT_PUBLIC_STREAM_URL` when the HTTPS stream exists
- Pages set `revalidate = 3600`, but **this does not pick up Google Sheet edits.**
  `lib/content.ts` reads `content/schedule.json` off disk; revalidation just re-reads the same
  committed file. Schedule changes need `npm run content` (which re-fetches the sheet) plus a
  commit and redeploy. An earlier version of this document claimed otherwise — it was wrong.
  If the station wants sheet edits to appear on their own, that's a real change: fetch the CSV
  inside `getSchedule()` instead of reading the file.

### Cutover checklist (not yet done)

1. Deploy to staging, verify against `capture/`.
2. Confirm the `.html` redirects in `next.config.mjs` resolve.
3. Switch DNS **at easyDNS** — apex + `www` only. **Do not touch MX.**
4. Keep the Weebly subscription alive ~30 days as a rollback path.
5. Update radio directory listings (TuneIn, Streema, NCRA).

---

## 10. Related documents

| File | Contents |
|---|---|
| `README.md` | Day-to-day development reference |
| `StreamAddress.MD` | Full sysadmin manual for the live stream |
| `History.MD` | The audit and migration record — what the old site turned out to be, the plan, and the corrections made as findings changed. Read this to understand *why* rather than *what*. |
| `capture/manifest.json` | Every captured URL, byte count and `_orig` variant |
