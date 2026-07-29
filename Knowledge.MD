# Project knowledge — everything needed to pick this up on another machine

Migration of **CHMR-FM 93.5** (chmr.ca), the campus and community radio station at Memorial
University of Newfoundland, off **Weebly** onto **Next.js**.

This document is the handover. `README.md` covers day-to-day use; this covers *why things
are the way they are*, what lives outside the repo, and what is still unfinished.

---

## 1. Get it running

```bash
git clone git@github.com:olehgavrilyuk/MovingCHMRSite.git
cd MovingCHMRSite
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
| Contact + music-submission forms | Email provider choice + API key (Resend/Postmark) |
| Donation | A real payment link. The old site had none — `donate.html` said only "contact the station". |
| Analytics | A new GA4 property ID |
| Tockify events embed | Calendar ID; `/events` currently renders the Google Form |
| **15 show descriptions** | Copy from the station — these programmes are on air with no description anywhere |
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
- Pages revalidate hourly (`revalidate = 3600`) so schedule edits in the Google Sheet appear
  without a deploy.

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
| `capture/manifest.json` | Every captured URL, byte count and `_orig` variant |
| `~/.claude/plans/i-need-to-move-magical-wozniak.md` | Original audit + migration plan, with corrections recorded as they were found. **Not in this repo** — copy it across if you want the full history. |
