// Phase 1 — pull programme descriptions out of the captured day-of-week pages.
//
// The ~35 individual show pages on the Weebly site are empty stubs; every real
// programme description lives on monday.html … sunday.html, as a run of blocks
// separated by <hr class="styled-hr">. Each block is either a plain paragraph or
// a two-column layout (text + logo).
//
// Output: content/shows.json — one record per programme, merged across days,
// plus a coverage report against the live schedule.
//
//   node tools/extract-shows.mjs [--print]

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fetchSchedule } from './fetch-schedule.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURE = join(ROOT, 'capture');
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

/** Cloudflare rewrites mailto links to /cdn-cgi/l/email-protection#<hex>. Undo it. */
function decodeCloudflareEmail(hex) {
  try {
    const key = parseInt(hex.slice(0, 2), 16);
    let out = '';
    for (let i = 2; i < hex.length; i += 2) {
      out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
    }
    return out;
  } catch {
    return null;
  }
}

// Some cells were pasted into the Weebly editor already-encoded, so they carry
// double-encoded entities (&amp;agrave;). Decode repeatedly until it settles.
function decodeEntities(s) {
  let out = s;
  for (let pass = 0; pass < 3; pass++) {
    const next = decodeOnce(out);
    if (next === out) break;
    out = next;
  }
  return out;
}

// Station copy is full of accented French entities alongside the usual quotes.
const NAMED_ENTITIES = {
  nbsp: ' ', lt: '<', gt: '>', quot: '"', apos: "'",
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·',
  agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', auml: 'ä', aring: 'å',
  egrave: 'è', eacute: 'é', ecirc: 'ê', euml: 'ë',
  igrave: 'ì', iacute: 'í', icirc: 'î', iuml: 'ï',
  ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ouml: 'ö',
  ugrave: 'ù', uacute: 'ú', ucirc: 'û', uuml: 'ü',
  ccedil: 'ç', ntilde: 'ñ', szlig: 'ß', aelig: 'æ', oelig: 'œ',
  Agrave: 'À', Eacute: 'É', Egrave: 'È', Ccedil: 'Ç', Ouml: 'Ö', Uuml: 'Ü',
  copy: '©', reg: '®', deg: '°', eur: '€', pound: '£',
};

function decodeOnce(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-zA-Z]+);/g, (whole, name) =>
      Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : whole
    )
    // &amp; goes last so "&amp;eacute;" survives one pass and resolves on the next.
    .replace(/&amp;/g, '&');
}

function toText(html) {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[​﻿]/g, '')       // zero-width junk the Weebly editor sprinkles everywhere
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

function contentRegion(html) {
  const marker = html.indexOf('id="wsite-content"');
  if (marker === -1) return '';
  // Start *after* the opening tag, or its leftover attributes leak into the text.
  const start = html.indexOf('>', marker) + 1;
  const end = html.indexOf('<div class="footer-wrap">', start);
  return html
    .slice(start, end === -1 ? html.length : end)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    // Cloudflare obfuscates bare addresses as <span class="__cf_email__" data-cfemail="..">
    .replace(/<span[^>]*class="__cf_email__"[^>]*data-cfemail="([0-9a-f]+)"[^>]*>[\s\S]*?<\/span>/gi,
      (whole, hex) => decodeCloudflareEmail(hex) ?? whole);
}

const TIME_RANGE = /^\s*(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})\s*[-–]\s*/;

function parseBlock(block) {
  const text = toText(block);
  if (!text) return null;

  const firstLine = text.split('\n')[0];
  const m = firstLine.match(TIME_RANGE);
  if (!m) return null;

  const rest = firstLine.slice(m[0].length);
  // "Name - description..."  |  "Name" (no description)
  const split = rest.search(/\s[-–]\s/);
  const name = (split === -1 ? rest : rest.slice(0, split)).trim().replace(/[-–\s]+$/, '');
  if (!name) return null;

  const remainder = split === -1 ? '' : rest.slice(split).replace(/^\s*[-–]\s*/, '');
  const laterLines = text.split('\n').slice(1);
  const description = [remainder, ...laterLines]
    .join('\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !/^(website|email|e-mail)\s*:/i.test(l))
    .join('\n')
    .trim();

  const image = block.match(/<img[^>]*src="(\/uploads\/[^"]+)"/)?.[1] ?? null;

  const links = [];
  for (const link of block.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const href = link[1];
    const label = toText(link[2]);
    if (href.includes('/cdn-cgi/l/email-protection')) {
      const email = decodeCloudflareEmail(href.split('#')[1] ?? '');
      if (email) links.push({ type: 'email', value: email });
    } else if (/^https?:/i.test(href)) {
      links.push({ type: 'website', value: href, label: label || href });
    }
  }
  // Some pages write the address as plain text rather than a real link.
  for (const plain of text.matchAll(/\b([\w.+-]+\s*\[at\]\s*[\w.-]+\.\w+)/gi)) {
    links.push({ type: 'email', value: plain[1].replace(/\s*\[at\]\s*/, '@') });
  }

  return { name, start: m[1], end: m[2], description, image, links };
}

function slugify(name) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’!.,()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// The day pages and the schedule sheet spell some programmes differently.
// These are the confirmed same-show pairs; left side is the canonical slug.
const SLUG_ALIASES = {
  'weekday-preppers-club': 'weekday-prepper-club',
  'celt-in-a-twist': 'celt-in-a-twist',
};

/** "Yes B'y" and "Yes B'y!" are the same programme; so is "Jazz Pizzazz(repeat)". */
function normaliseKey(name) {
  const slug = slugify(name.replace(/\(repeat\)/i, '')).replace(/-+$/, '');
  return SLUG_ALIASES[slug] ?? slug;
}

export async function extractShows() {
  const shows = new Map();

  for (const day of DAYS) {
    const html = await readFile(join(CAPTURE, `${day}.html`), 'utf8');
    const region = contentRegion(html);
    const blocks = region.split(/<hr class="styled-hr"[^>]*>(?:<\/hr>)?/i);

    for (const block of blocks) {
      const parsed = parseBlock(block);
      if (!parsed) continue;
      const key = normaliseKey(parsed.name);
      const existing = shows.get(key);
      const airing = { day: day[0].toUpperCase() + day.slice(1), start: parsed.start, end: parsed.end };

      if (!existing) {
        shows.set(key, {
          slug: key,
          name: parsed.name,
          description: parsed.description,
          image: parsed.image,
          links: parsed.links,
          airings: [airing],
          sourcePages: [`${day}.html`],
        });
      } else {
        existing.airings.push(airing);
        existing.sourcePages.push(`${day}.html`);
        // Keep the richest version of each field — day pages repeat shows unevenly.
        if (parsed.description.length > existing.description.length) existing.description = parsed.description;
        if (!existing.image && parsed.image) existing.image = parsed.image;
        for (const link of parsed.links) {
          if (!existing.links.some((l) => l.type === link.type && l.value === link.value)) {
            existing.links.push(link);
          }
        }
      }
    }
  }

  return [...shows.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function main() {
  const shows = await extractShows();
  const described = shows.filter((s) => s.description.length > 0);

  let schedule = null;
  try {
    schedule = await fetchSchedule();
  } catch (err) {
    console.warn(`(schedule cross-reference skipped: ${err.message})`);
  }

  if (process.argv.includes('--print')) {
    for (const s of shows) {
      const airings = s.airings.map((a) => `${a.day.slice(0, 3)} ${a.start}-${a.end}`).join(', ');
      console.log(`\n### ${s.name}  [${s.slug}]`);
      console.log(`    airs: ${airings}`);
      if (s.image) console.log(`    image: ${s.image.split('/').pop()}`);
      for (const l of s.links) console.log(`    ${l.type}: ${l.value}`);
      if (s.description) console.log(`    ${s.description.replace(/\n/g, '\n    ').slice(0, 300)}`);
      else console.log('    (no description)');
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log(`Shows found on day pages:      ${shows.length}`);
  console.log(`  with a description:          ${described.length}`);
  console.log(`  with a logo/image:           ${shows.filter((s) => s.image).length}`);
  console.log(`  with a website or email:     ${shows.filter((s) => s.links.length).length}`);

  if (schedule) {
    const scheduled = new Map();
    for (const p of schedule.programmes) {
      const clean = p.split('\n')[0].trim();
      if (/^mixed bag$/i.test(clean)) continue;
      scheduled.set(normaliseKey(clean), clean);
    }
    const haveDesc = new Set(described.map((s) => s.slug));
    const missing = [...scheduled.entries()].filter(([key]) => !haveDesc.has(key));
    const orphans = shows.filter((s) => !scheduled.has(s.slug) && !/^mixed-bag$/.test(s.slug));

    console.log(`\nProgrammes in the live schedule (excl. Mixed Bag): ${scheduled.size}`);
    console.log(`  covered by a description:   ${scheduled.size - missing.length}`);
    console.log(`  NO description anywhere:    ${missing.length}`);
    for (const [, label] of missing) console.log(`      - ${label}`);
    if (orphans.length) {
      console.log(`\nDescribed but no longer in the schedule: ${orphans.length}`);
      for (const o of orphans) console.log(`      - ${o.name}`);
    }
  }

  await mkdir(join(ROOT, 'content'), { recursive: true });
  await writeFile(join(ROOT, 'content', 'shows.json'), JSON.stringify(shows, null, 2));
  console.log(`\nWrote content/shows.json (${shows.length} programmes)`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
