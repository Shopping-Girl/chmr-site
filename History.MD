# Audit and migration history

The working record of the chmr.ca migration, from the first external audit through the
rebuild. Preserved as a history rather than tidied into a summary — the corrections are the
useful part, because several early conclusions turned out to be wrong in ways that changed
the scope.

**How to read it.** Parts 1–3 are the plan as it was written and amended while the work
happened. Where a finding was later contradicted, the correction was appended rather than
edited over the top, so the reasoning stays visible. Part 4 records what diverged between
plan and delivery, and what was learned after the plan stopped being updated.

For current state see `README.md` (development), `Knowledge.MD` (handover) and
`StreamAddress.MD` (the live stream).

---

## Context

CHMR-FM (93.5, Memorial University of Newfoundland) runs www.chmr.ca on Weebly. The
credentials for the Weebly account are not currently available, so the site had to be
audited from the outside — HTTP headers, page source, theme assets, sitemap, DNS. This
document records what the site actually is, and the plan to move it off Weebly.

Good news up front: **everything needed to rebuild is publicly reachable.** No page is
behind a login, `sitemap.xml` lists all 89 pages, and all media sits under `/uploads/...`
on the public origin. Weebly credentials are only needed for three things: the Weebly-hosted
form submissions archive, the store/membership records, and to eventually turn the site off.

---

## Part 1 — What the site is (audit findings)

### Platform & hosting

| Layer | What it is | Evidence |
|---|---|---|
| CMS | **Weebly** (now Weebly by Square) | `X-Host: grn88.sf2p.intern.weebly.net`, `cdn11.editmysite.com`, `_W` JS namespace |
| Account | user `40417335`, site `515364687485339884`, locale `en_US`, store currency `CAD` | inline `_W` config |
| Rendering | Server-side PHP → flat HTML, **one `.html` file per page**. No SPA, no build step, no API. | `/about.html`, `/shows.html`, … |
| Edge | Cloudflare, operated by Weebly (not a customer CF account) | `CF-Ray`, `Server: cloudflare`, `cdn-cache-control` |
| DNS | **easyDNS** (`rush/nirvana/motorhead.easydns.*`) — this is the lever for cutover | NS records |
| A record | `chmr.ca` and `www.chmr.ca` → `199.34.228.77` (Weebly) | dig |
| Email | MX → `mx-caprica.easydns.com` — **independent of Weebly, unaffected by migration** | MX records |

### Front-end stack

- **jQuery 1.8.3** (released 2012) + Weebly's `main.js`, `commerce-core.js`, `main-membership-site.js`
- **Mustache** templates shipped in `/files/templateArtifacts.js` (membership, search, commerce partials)
- **Backbone** models for membership + commerce (`_W.Membership.BackboneModelData`)
- fancybox (legacy), `wicons` / `wsocial` icon fonts, EOT/SVG font fallbacks for IE
- **Theme: "Cento"** — a stock Weebly theme. Its files are `/files/main_style.css`,
  `/files/theme/custom.js`, `/files/theme/plugins.js`, `/files/theme/fonts/Cento-*`.
  Webfonts: Cento (theme), Montserrat, Open Sans.
- Content is Weebly editor elements: `wsite-section`, `wsite-multicol`, `wsite-image`,
  and hand-written `.wcustomhtml` blocks.

### Hand-patched customisations (someone edited this recently)

- A `<style>` block in `<head>` that kills clicks on the top-level nav
  (`pointer-events: none` on `listening|community|explore|join|support`) — because those
  nav items have literally broken hrefs: `http://#join`, `http://##community`,
  `http://#explore`, `http://#listening`, `http://#support`. They're dropdown parents;
  the CSS is a workaround, not a fix. Those bogus URLs also leaked into `robots.txt`.
- A `<style>` block hiding `#wsite-user-register-marketing-wrapper`.
- A custom HTML button bar on the homepage (`.button-container` / `.my-btn`) with inline CSS.
- All of these carry Ukrainian-language comments — i.e. previous dev work inside the
  Weebly editor, not stock theme output.

### Third-party integrations (the real migration surface)

| Function | Service | Notes |
|---|---|---|
| **Live stream** | `http://192.99.14.49:9005/live128` — Icecast/Shoutcast, **raw IP, HTTP-only** | Hard-coded, no TLS, no hostname. There is no on-page player element — the "CHMR ON-LINE" button just opens the stream URL. `listen-live.html` / `player.html` are empty leftovers. |
| Also-listen | `radioplayer.ca` link | outbound only |
| **Program schedule** | **Published Google Sheet** iframed into `full-schedule1.html` (`docs.google.com/spreadsheets/d/e/2PACX-1vRw7…/pubhtml`) | The schedule is not site content at all |
| **Events** | **Tockify** (`public.tockify.com/browser/embed.js` + submit-event form) | |
| **Forms** | **Google Forms** (embedded on `events.html`, `forms.gle/sDhS2Hu…` on `volunteer.html`) **and** Weebly's native forms → `//www.weebly.com/weebly/apps/formSubmit.php` | Weebly-native forms die with the platform |
| **Newsletter** | **Mailchimp** (`chmr.us17.list-manage.com`, list `cda31aa75e`) | portable as-is |
| Studio booking | **Roomzilla** (`chmr.roomzilla.me`) | external link only |
| Maps | `weebly.com/weebly/apps/generateMap.php` iframe (Google Maps proxy) — in the global footer + `contact.html` | Weebly-only, must be replaced |
| Social | Facebook SDK page plugin on `news.html` — **broken**, ships `appId=APP_ID` placeholder | |
| Popups/widgets | **Zotabox** (2 widget IDs) + **POWr** popup | |
| **Analytics** | **Google Analytics `UA-39299954-1`** — Universal Analytics, **shut down July 2023, collecting nothing** + Weebly's own `snowday262.js` | No GA4 property present |
| Store | **Weebly Commerce** — 2 categories, 1 product ("Support Campus/Community Radio…"), CAD, PayPal/Authorize.net plumbing loaded | Effectively a donation button |
| Members | Weebly Membership — registration disabled (`allowMemberRegistration = false`, `showLogin = false`); `for-members.html` / `member-resources.html` are publicly readable | Nothing real to migrate |

### Content inventory

- **89 pages** in `sitemap.xml`. Roughly: ~35 individual show pages, 7 day-of-week schedule
  pages, ~15 real institutional pages (about, contact, donate, advertising, volunteer,
  submit-your-music, news, events, our-team, member-resources…), 3 store pages.
- **~15–20 of the 89 are junk/orphans** that should not be carried over:
  `test.html`, `test1.html`, `draft.html`, `hide.html`, `hide-all-the-shows.html`,
  `old-home.html`, `blocks.html`, `product.html`, `previos-sybmit.html`, and duplicate
  pairs — `about.html`/`about1.html`, `full-schedule.html`/`full-schedule1.html`,
  `member-resources.html`/`member-resources1.html`,
  `jazz-pizzazz.html`/`jazzpizazz.html`/`jazzpizazz-163537.html`.
- **127 unique `/uploads/…` assets**: ~72 images (jpg/png/jpeg/gif/webp), **15 PDFs**
  (program guide, rate card, member docs), **3 MP3s**.
- Page HTML is ~96 KB each, of which ~90 KB is Weebly boilerplate. Actual editorial content
  per show page is a paragraph and an image — the site is far smaller than the page count suggests.

> **⚠ Later corrected.** That last sentence is wrong — see Part 1b. The show pages contain
> nothing at all.

### Bottom line

It's a stock Weebly "Cento" theme, ~2012-era jQuery front end, with the genuinely dynamic
parts (schedule, events, forms, newsletter, booking, stream) already outsourced to Google
Sheets, Tockify, Google Forms, Mailchimp, Roomzilla and an Icecast box. **Weebly is doing
almost nothing except hosting static pages and a nav.** That makes this an unusually clean
migration — but also means the rebuild is mostly a design/IA job, not a data-porting job.

---

## Part 1b — Corrections after Phase 0/1 (what the capture actually showed)

The external audit above got one thing materially wrong. Correcting it here rather than
editing it away, because it changes Phase 2 scope.

**The ~35 individual show pages are empty stubs.** Not "a paragraph and an image" —
literally zero content between `#wsite-content` and the footer. `jazz-pizzazz.html`,
`world-beat-radio.html`, `wings.html`, `terra-informa.html` and ~30 more render nothing but
header, an empty section, and the global footer. They exist only so the nav has somewhere
to point. Measured across all 89 captured pages:

| Bucket | Count |
|---|---|
| Pages with real content (≥200 chars) | **25** |
| Thin pages (<200 chars) | 5 |
| **Completely empty (zero content)** | **59** |

Two thirds of the site is empty pages. `our-team.html`, `for-members.html`, `listen-live.html`,
`player.html` and all ~35 show pages render nothing at all. `shows.html` — the show directory —
is a half-built placeholder whose entries read "more" and "More". After dropping scratch pages,
duplicates and empty stubs, **14 pages carry real editorial content** and were ported.

**Where the show content actually lives:** the 7 day-of-week pages
(`monday.html` … `sunday.html`). Each is a run of blocks separated by
`<hr class="styled-hr">`, formatted `TIME - TIME - Show Name - description`, sometimes
with a logo in a second column and a `Website:` / `Email:` line. Extracting those yields
**55 programme records, 45 with descriptions, 13 with logos, 9 with a website or email.**

**The schedule sheet is the live source of truth, and it is newer than the website.**
`full-schedule.html` (the hand-built HTML table, headed "2025 Winter Schedule") is stale.
The published Google Sheet — linked from the nav as `full-schedule1.html` — currently lists
shows the site's own table doesn't (Keepin It Cool With Katie, Open Air, One Track Mind,
Ukrainizer) and has dropped others. **45 distinct programmes** plus automated "Mixed Bag"
filler, across 252 half-hour slots covering 07:00–01:00 daily.

**The sheet's `pubhtml` view no longer returns data.** Google now serves a JavaScript shell
for that URL; a plain fetch gets an empty `#sheets-viewport`. The iframe on the live site
only works because the browser runs Google's JS. For build-time parsing, the
`.../pub?gid=0&single=true&output=csv` export of the same published sheet returns real CSV.
`tools/fetch-schedule.mjs` uses that, resolves the sheet's ambiguous 12-hour times into a
real 24-hour grid, and merges repeated cells into blocks.

**Content gaps the station will need to fill (not something the migration can invent):**

- **15 programmes currently airing have no description anywhere on the site** —
  Alternative Radio, Blocks, Blues Deluxe, Campus Connect, Keepin It Cool With Katie,
  Muse News, One Track Mind, Open Air, Rainbow Country, Roots Branches and Beyond, Spot On,
  The Friday Morning Markout, This Way Out, Ukrainizer, World Beat Radio.
- **16 described programmes no longer appear in the schedule** — Alder Radio, Butch at the
  Beach, Carsick, Celt in a Twist, Celtic Wake Up, Classic Country Show, Delay and
  Distortion, Evening Sports Talk, Fair Dinkum, Grand Trine presents Horo Stories,
  International Cafe, Scores and Soundtracks, Some Stutter Luh!, Sounds from the Harvey Rd
  Escarpment, The Literary Fairy, Доброго вечора. Ми з України. These are either cancelled
  (drop them) or renamed (map them) — a station-side call.

**Revised Phase 2 scope.** There is no 35-page show port. The show directory is generated
from `content/shows.json` + the live sheet, and the real editorial work is ~25 pages, of
which `about.html` (the station history, 1951–2001, with 11 archival photos) is by far the
most valuable and the most worth designing around.

---

## Part 2 — Migration plan

### Phase 0 — Capture everything ✅ DONE

`tools/capture.mjs` mirrors the live site with no Weebly access required, and is safe to
re-run (`--force` to refetch). Result: **89/89 pages, 127/127 assets, zero failures** —
224 files, 61.6 MB in `capture/`, with `capture/manifest.json` recording every URL, byte
count and `_orig` variant. Includes the 15 PDFs and 3 MP3s. The station's archive no longer
depends on the Weebly account staying alive.

Still outstanding here (needs the station's Google accounts, not Weebly):
snapshot the Tockify event list and the Google Forms response sheets.

### Phase 1 — Content extraction ✅ DONE

`tools/extract-pages.mjs` → `content/pages/*.md` (14 pages, Markdown + frontmatter,
images/files/emails/embeds recorded). `tools/extract-shows.mjs` → `content/shows.json`
(55 programmes merged across the 7 day pages). `tools/fetch-schedule.mjs` →
`content/schedule.json` (live sheet, 48 programmes, 252 slots).
`tools/survey.mjs` and `tools/dump.mjs` are the diagnostics used to reach the findings above.

Handled along the way: Cloudflare email obfuscation (both the `/cdn-cgi/l/email-protection`
links and the `__cf_email__` spans) is decoded back to real addresses; double-encoded HTML
entities (`&amp;eacute;`) are resolved; the sheet's ambiguous 12-hour times are lifted into a
real 24-hour grid; near-duplicate programme names are merged.

### Phase 2 — Rebuild: Next.js (App Router), full redesign, content preserved

**Decisions taken:** rebuild as a Next.js/React app with **Tailwind + shadcn/ui**; redesign
the front end rather than reproduce the Cento theme; carry over all real content, drop the junk.

**Status: core complete and verified.** Next.js 16 App Router, Tailwind v4, shadcn/ui
(radix-nova preset), 81 pages generated, all static/SSG, `npm run build` green.
Built: site shell + working nav, persistent stream player with graceful degradation,
generated show directory (54 pages), schedule (week view + 7 per-day routes),
14 editorial pages, `.html` redirect map, sitemap, robots, contact map, Mailchimp signup.

**Still outstanding — each needs something from the station:**

| Item | Blocked on |
|---|---|
| Contact + music-submission forms | Choice of email provider and an API key (Resend/Postmark) |
| Donation | A real payment link (Stripe/PayPal) — the old site had none, only "contact us" |
| Analytics | A new GA4 property ID (UA-39299954-1 is dead) |
| Tockify events embed | Calendar ID for the browser embed; `/events` currently renders the Google Form |
| Show descriptions | Copy for the 15 on-air programmes that have none |

**Project shape** *(as originally proposed — see Part 4 for what was actually built)*

```
app/
  layout.tsx                 # shell: header/nav, footer, <PersistentPlayer/>
  page.tsx                   # home
  shows/page.tsx             # show directory (from content/shows/*.md)
  shows/[slug]/page.tsx      # generateStaticParams over ~35 shows
  schedule/page.tsx          # built from the Google Sheet (see below)
  (site)/[slug]/page.tsx     # about, contact, donate, advertising, volunteer, news, …
  api/now-playing/route.ts   # optional: proxy Icecast status JSON
content/                     # Markdown + frontmatter, output of Phase 1
public/uploads/              # the 127 migrated assets, renamed to real slugs
components/                  # Player, ShowCard, ScheduleGrid, Nav, …
```

Static-first: `export const dynamic = 'force-static'` / ISR everywhere. Nothing here needs a
database. Deploy to Vercel or Cloudflare Pages.

**Pieces to build**

- **Site shell & nav** — new IA. The current top-level items (`Join`, `Listening`,
  `Community`, `Explore`, `Support`) are dropdown parents with broken `http://#join` hrefs,
  patched over with a `pointer-events:none` hack. In the rebuild they become real landing
  pages or proper disclosure menus, and the hack is deleted.
- **Show directory** — one Markdown collection, ~35 entries, replacing 35 hand-built pages.
  Frontmatter: `title, host, slug, day, startTime, endTime, genre, image, description, links`.
  Day-of-week pages (`monday.html` … `sunday.html`) become filtered views of that collection,
  not 7 separate documents.
- **Schedule** — keep the published Google Sheet as the editorial source (volunteers already
  maintain it); fetch + parse it at build time with ISR (e.g. hourly revalidate) and render a
  real responsive schedule grid. Removes the iframe, keeps the volunteer workflow.
- **Persistent live player** — a React `<audio>` player in the root layout, so it survives
  client-side navigation. **Blocker:** the stream is `http://192.99.14.49:9005/live128` —
  plain HTTP on a bare IP; an HTTPS site cannot play it (mixed content). Needs
  `stream.chmr.ca` with TLS on the Icecast/Shoutcast box, or a TLS proxy. **Resolve this
  before building the player** — it gates the flagship feature. Once TLS is in place,
  `/api/now-playing` can proxy Icecast's `status-json.xsl` for now-playing metadata.
- **Forms** — Weebly's `formSubmit.php` dies at cutover. Rebuild contact and
  music-submission as Server Actions + Resend/Postmark, with a spam guard. The Google Forms
  already in use (volunteer, event submission) can stay embedded or be rebuilt to match.
- **Map** — drop `generateMap.php`; plain Google Maps embed or a static map image on
  `/contact` (coords already known: 47.572691, -52.734642).
- **Donation** — the Weebly store is a single product. Replace with a direct Stripe payment
  link or PayPal donate button; no cart, no commerce stack.
- **Analytics** — `UA-39299954-1` is dead. New GA4 property (or Plausible) via
  `next/third-parties`.
- **Ports unchanged** — Mailchimp signup, Tockify events, Roomzilla booking link.
- **Retire** — Zotabox (2 widgets), POWr popup, the broken Facebook SDK embed
  (`appId=APP_ID`), the injected hack stylesheets.
- **Assets** — 127 files into `public/uploads/` with meaningful filenames; images through
  `next/image`; keep the 15 PDFs and 3 MP3s at stable paths (they're linked externally).

### Phase 3 — Cutover

1. Stand the new site up on a staging host; verify against the mirror page-by-page.
2. Build a redirect map from the 89 sitemap URLs → new URLs (`.html` extensions will
   almost certainly disappear; every kept page needs a 301). Junk pages → 410 or → home.
3. Update DNS **at easyDNS**, not at Weebly — apex + `www` A/CNAME only.
   **Do not touch the MX records** (easyDNS-hosted email is independent).
4. Keep the Weebly subscription alive ~30 days post-cutover as a rollback path.
5. Post-cutover: fresh `sitemap.xml` + clean `robots.txt` (the current one has junk
   `Disallow: /http://#join`-style entries), submit to Search Console, verify redirects.

### Verification

- Crawl staging with the Phase 0 sitemap and diff page titles/H2s/body text against the mirror.
- Assert all 127 assets resolve 200 on the new host.
- Test the audio player over HTTPS in Chrome/Safari/Firefox + iOS — the mixed-content case.
- Submit each migrated form and confirm delivery to a real inbox.
- Lighthouse pass; confirm GA4 fires; confirm all 89 old URLs 301 (or intentionally 410).

---

## Part 3 — Known risks (as assessed during planning)

1. **Stream TLS.** `http://192.99.14.49:9005/live128` cannot be played from an HTTPS page.
   The current box is `satcom.rfchosting.ca` running **Centova Cast** (`cc-web/1.6.3`) — a
   managed stream host. **Decision taken: CHMR will self-host the stream instead.**
   Full sysadmin manual written: **`StreamAddress.MD`** — sizing, DNS at easyDNS, Icecast
   config, TLS via Caddy/nginx reverse proxy (with native-Icecast TLS as a documented
   fallback), firewall, encoder setup, metadata, verification, relay-based cutover,
   hardening and troubleshooting. Target URL: `https://stream.chmr.ca/live128`.
   Confirmed along the way: Icecast 2.4.4, mount `/live128`, 128 kbps MP3; the Icecast
   `<hostname>` is still the default `example.com`; no now-playing track metadata is being
   sent, so `/api/now-playing` would return nothing until that is enabled at the source.
   Also found: the homepage's "CHMR ON-LINE" button is written protocol-relative
   (`//192.99.14.49:9005/live128`), so on the HTTPS site it resolves to `https://` and
   **fails for every visitor today**.
2. **No Weebly credentials.** Not blocking for content (everything is publicly crawlable),
   but needed eventually to retrieve archived form submissions, check the store for real
   orders, and cancel the subscription. Recovery runs through the account's registered email.
3. **Content editing after cutover.** A Next.js app means volunteers cannot edit pages the way
   they do in Weebly today. Either accept git/Markdown edits, or plan a CMS layer
   (Sanity, Contentlayer + Decap) as a follow-up — worth deciding before launch, not after.

   > **⚠ Later corrected.** Do not use Decap CMS — see Part 4.
4. **Redesign scope.** "Redesign" makes this a design project as much as a migration; the
   engineering above assumes a design direction gets settled early.

---

## Part 4 — What actually shipped, and later corrections

Recorded after the plan stopped being updated.

### Divergences from the proposed project shape

| Planned | Built | Why |
|---|---|---|
| `shows/[slug]` from `content/shows/*.md` | Generated from a single `content/shows.json` | The extractor merges one record per programme across up to seven day pages; separate files would have to be re-merged on read. |
| `(site)/[slug]` route group | Plain `app/[slug]` | No second layout was needed, so the group added nothing. |
| `api/now-playing` | **Not built** | The stream sends no track metadata, so it would return nothing. Blocked at the source, not in the app. |
| Day pages as filtered views | Real routes, `app/schedule/[day]` | Query-string filtering forced the page dynamic and pushed the grid behind Suspense, leaving the server HTML empty. Real routes keep each day independently indexable. |
| Assets "renamed to real slugs" | Original Weebly paths kept | Renaming would break the 15 PDFs and 3 MP3s, which are linked from outside the site. |
| Images via `next/image` | Plain `<img>`, lazy-loaded | Markdown images carry no intrinsic dimensions; `next/image` would need invented width/height. |

Also added, unplanned: `.gitattributes` marking `capture/**` as binary so git cannot rewrite
line endings in the archive, and `tools/sync-assets.mjs` so `public/uploads` is derived at
build time rather than committed twice.

### Corrections to earlier conclusions

**Decap CMS is not safe to recommend** (contradicts risk 3 above). It is poorly maintained,
with an unpatched moderate-severity XSS from September 2025 and a proxy-server vulnerability
reported in June 2026 that the maintainer deleted without responding. **Sveltia CMS** is its
actively-developed successor. For this project the recommendation is **Payload** where
capability matters (needs Postgres + S3-compatible storage) or **Keystatic** where zero
infrastructure matters. Note that a git-based CMS is a poor fit if the station ever wants an
episode archive — git handles large audio badly, and there are already MP3s in `capture/`.

**The stream blocker was mis-scoped twice.** First assessed as "highest risk, needs an nginx
build". Investigation showed the box is a managed Centova Cast host with port 443 already
open, which would likely have made it a support email. The station then chose to self-host,
so `StreamAddress.MD` was rewritten as a full sysadmin manual. All three framings are
defensible; the lesson is that the hosting arrangement should have been established before
estimating the work.

**"That button is broken for everyone" was too broad.** The red *CHMR ON-LINE* button is
genuinely broken (protocol-relative → `https://` → no TLS on port 9005). But the CHMR logo
image next to it links to the explicit `http://` URL with `target="_blank"` and works fine,
because link navigation is exempt from mixed-content rules. Listening was never broken —
only that one button.

### Phase 3 status

Not started. The cutover checklist in Part 2 stands unchanged.
