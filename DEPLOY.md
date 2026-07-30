# Deploying chmr.ca

Everything the person putting this on hosting needs. Written for someone who has
not worked on the codebase.

Read `Knowledge.MD` too — it explains *why* things are the way they are. This
file is only the mechanics.

---

## 1. Before you start — read this bit

**The site currently ships as a holding page.** That is deliberate, not a bug.
The homepage, the whole `/support` section and `/events` are switched off behind
flags in `lib/config.ts`:

```ts
export const supportSectionLive = false;
export const eventsPageLive = false;
export const homepageLive = false;
```

The real pages are all built and in the repo. Set a flag to `true` and that
section comes back with no other change. Do not "fix" the holding page by
rewriting it — flip the flag.

What *is* live: Shows, Schedule, Open Door (with audio), Get Involved, About,
Contact, Search, and the legal pages.

---

## 2. What you need

| Thing | Notes |
|---|---|
| Repo access | `github.com/Shopping-Girl/chmr-site`. Ask the owner for a collaborator invite — do **not** ask for a personal access token, use your own. |
| Node | 20 or newer; 24 preferred. There's no `.nvmrc`, so set it in your host's config. |
| A host that runs a build | Vercel and Cloudflare Pages both work. **A plain static file upload will not work** — see §4. |
| Domain access | easyDNS, for the cutover. |

---

## 3. Build and run

```bash
npm ci
npm run build
npm start
```

`npm run build` is `node tools/sync-assets.mjs && next build`. The sync step
copies ~100 images from `capture/uploads/` into `public/uploads/`. That folder is
gitignored and **regenerated on every build**, which is why the build step is not
optional.

### Environment variables

Only one, and it's optional:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_STREAM_URL` | The HTTPS stream URL, once one exists. |

Leave it unset and the site falls back to the station's current HTTP Icecast
stream (`http://192.99.14.49:9005/live128`). Because that's insecure, browsers
block it from playing inside an HTTPS page, so the player opens the stream in a
new tab instead. That's a deliberate degradation, not a broken player. Setting
this variable to an `https://` URL switches on real in-page playback with no
code change.

---

## 4. Where the content comes from

There is no CMS and no database. Content is files in the repo:

- `capture/` — a frozen copy of the old Weebly site. **Source of truth. Never edit.**
- `content/pages/*.md` — extracted from `capture/` by `tools/extract-pages.mjs`
- `content/shows.json`, `content/schedule.json` — extracted / fetched
- `lib/config.ts` — station details, links, feature flags

To regenerate all of it:

```bash
npm run content
```

That runs three tools: `extract-pages`, `extract-shows`, and `fetch-schedule`
(which pulls the station's published Google Sheet as CSV).

**`npm run content` is NOT part of the build**, and that is intentional — a
deploy should never depend on a Google Sheet being reachable.

### ⚠️ Schedule changes do not appear on their own

Pages set `revalidate = 3600`, which looks like it means "the schedule refreshes
hourly". It does not. `lib/content.ts` reads `content/schedule.json` off disk, so
revalidating just re-reads the same committed file.

**To publish a schedule change:** run `npm run content`, commit the changed
JSON, redeploy. If the station expects sheet edits to go live by themselves,
that's a code change (fetch the CSV inside `getSchedule()`), not a config one.

### Editorial overrides

`tools/extract-pages.mjs` holds an `OVERRIDES` list — wording the station asked
to change after the capture was taken (e.g. the annual membership fee going from
$20 to $25). These are reapplied every time content is regenerated. If you edit
`content/pages/*.md` by hand, `npm run content` will overwrite you. Put the
change in `OVERRIDES` instead.

---

## 5. Hosting settings

- **Framework preset:** Next.js
- **Build command:** `npm run build`
- **Output:** leave as the Next.js default — do **not** set a static export directory
- **Install command:** `npm ci`
- **Node version:** 20+

Static/SSG throughout with ISR, so anything that runs Next 16 is fine.

---

## 6. Cutover

1. Deploy to a staging URL first. Spot-check pages against `capture/`.
2. Confirm the `.html` redirects in `next.config.mjs` resolve — the old Weebly
   URLs (`/full-schedule.html`, `/open-door.html`, `/donate.html`, …) all 308 to
   their new homes. Losing these loses the station's search ranking.
3. Switch DNS **at easyDNS** — apex + `www` only. **Do not touch the MX records**;
   station email is not part of this move.
4. Keep the Weebly subscription alive ~30 days as a rollback path.
5. Update directory listings that point at the old site: TuneIn, Streema, NCRA.

---

## 7. Known gaps — not bugs, don't "fix" them

These are all waiting on the station, not on a developer:

- **No favicon.** The wordmark is 5:1 and won't crop square. Needs a square mark.
- **No payment processor.** Every money page degrades to a pre-filled email. See
  `donationLink` and `membershipLink` in `lib/config.ts`.
- **HTTP stream.** See §3.
- **No Instagram link.** `externalLinks.instagram` is `null` on purpose — the
  archive never linked one. Set it and the button appears.
- **~40 shows have no artwork or description.** Needs the hosts.
- **Legal pages are unreviewed.** Privacy, terms and cookies were drafted against
  PIPEDA/CASL/ACA but no lawyer or board has signed off. The on-page "draft"
  banners were removed at the station's request; the review still hasn't happened.
- **One unverified claim:** the 40% sponsorship commission on `/support`. The
  archive confirms a commission exists but names no rate.

---

## 8. Who to ask

- **Content, prices, policy:** Rhea Rollmann, Station Manager — `chmrpd@gmail.com`
- **Open Door:** Katarina Gavrilyuk — `katarina.chmr@gmail.com`
- **Anything about why the code is shaped this way:** `Knowledge.MD`
