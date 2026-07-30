// Phase 1 — convert the captured Weebly pages into Markdown with frontmatter.
//
// Strips the ~90KB of Weebly chrome wrapped around every page and keeps the
// editorial content: headings, paragraphs, lists, images (with captions), links,
// file attachments and embeds.
//
//   node tools/extract-pages.mjs

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURE = join(ROOT, 'capture');
const OUT = join(ROOT, 'content', 'pages');

// Pages carried over, in nav order. Day pages and show stubs are handled by
// extract-shows.mjs; everything not listed here is dropped (see DISCARD).
const KEEP = [
  ['index.html', 'home', 'Home'],
  ['about.html', 'about', 'About CHMR'],
  ['events.html', 'events', 'Events'],
  ['news.html', 'news', 'News'],
  ['volunteer.html', 'volunteer', 'Volunteer'],
  ['become-part-of-a-team.html', 'join-a-team', 'Become Part of a Team'],
  ['open-door.html', 'open-door', 'Open Door'],
  ['chmr-alumni-community.html', 'alumni', 'CHMR Alumni Community'],
  ['submit-your-music.html', 'submit-your-music', 'Submit Your Music'],
  ['8203digital-submissions.html', 'digital-submissions', 'Digital Submissions'],
  ['advertising.html', 'advertising', 'Advertising'],
  ['donate.html', 'donate', 'Donate'],
  ['contact.html', 'contact', 'Contact'],
  ['member-resources.html', 'member-resources', 'Member Resources'],
];

// Recorded so the decision is reviewable rather than silent.
const DISCARD = {
  'test.html': 'scratch page',
  'test1.html': 'scratch page',
  'draft.html': 'scratch page',
  'hide.html': 'scratch page',
  'hide-all-the-shows.html': 'scratch page',
  'blocks.html': 'empty stub',
  'product.html': 'empty Weebly store page',
  'old-home.html': 'superseded by index.html',
  'about1.html': 'near-duplicate of about.html',
  'member-resources1.html': 'near-duplicate of member-resources.html',
  'full-schedule.html': 'stale hand-built table; superseded by the live Google Sheet',
  'full-schedule1.html': 'iframe wrapper around the Google Sheet; replaced by /schedule',
  'previos-sybmit.html': 'misspelled superseded copy of submit-your-music',
  'jazzpizazz.html': 'duplicate show stub',
  'jazzpizazz-163537.html': 'duplicate show stub',
  'jazz-links.html': 'empty show stub',
  'player.html': 'empty leftover',
  'player1.html': 'empty leftover',
  'listen-live.html': 'empty leftover; replaced by the new player',
  'our-team.html': 'empty stub — no content was ever added',
  'for-members.html': 'empty stub — no content was ever added',
  'shows.html': 'half-built placeholder ("more", "More"); replaced by the generated show directory',
};

const NAMED_ENTITIES = {
  nbsp: ' ', lt: '<', gt: '>', quot: '"', apos: "'",
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·',
  agrave: 'à', aacute: 'á', acirc: 'â', auml: 'ä', aring: 'å',
  egrave: 'è', eacute: 'é', ecirc: 'ê', euml: 'ë',
  igrave: 'ì', iacute: 'í', icirc: 'î', iuml: 'ï',
  ograve: 'ò', oacute: 'ó', ocirc: 'ô', ouml: 'ö',
  ugrave: 'ù', uacute: 'ú', ucirc: 'û', uuml: 'ü',
  ccedil: 'ç', ntilde: 'ñ', szlig: 'ß', aelig: 'æ', oelig: 'œ',
  Agrave: 'À', Eacute: 'É', Egrave: 'È', Ccedil: 'Ç',
  copy: '©', reg: '®', deg: '°', pound: '£',
};

function decodeEntities(s) {
  let out = s;
  for (let pass = 0; pass < 3; pass++) {
    const next = out
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&([a-zA-Z]+);/g, (whole, name) =>
        Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : whole
      )
      .replace(/&amp;/g, '&');
    if (next === out) break;
    out = next;
  }
  return out.replace(/[​﻿]/g, '');
}

function decodeCloudflareEmail(hex) {
  try {
    const key = parseInt(hex.slice(0, 2), 16);
    let out = '';
    for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
    return out;
  } catch { return null; }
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

/** Convert the surviving Weebly markup to Markdown. */
function toMarkdown(region, collected) {
  let s = region;

  // Weebly's horizontal rules are section separators.
  s = s.replace(/<hr[^>]*>(?:<\/hr>)?/gi, '\n\n---\n\n');

  // Images: record them and emit Markdown, keeping any caption text.
  s = s.replace(
    /<div class="wsite-image[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi,
    (_match, inner) => {
      const src = inner.match(/<img[^>]*src="([^"]+)"/i)?.[1];
      if (!src) return '\n';
      const href = inner.match(/<a[^>]*href='([^']+)'/i)?.[1] ?? inner.match(/<a[^>]*href="([^"]+)"/i)?.[1];
      const caption = decodeEntities(
        (inner.match(/<div style="display:block;font-size:90%">([\s\S]*?)<\/div>/i)?.[1] ?? '')
          .replace(/<[^>]+>/g, '')
      ).trim();
      collected.images.push({ src, caption: caption || null, link: href || null });
      const md = `![${caption || ''}](${src})`;
      return `\n\n${href && !href.startsWith('/uploads') ? `[${md}](${href})` : md}\n\n`;
    }
  );

  // Attachments and links.
  s = s.replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_match, href, label) => {
    const text = decodeEntities(label.replace(/<[^>]+>/g, '')).trim();
    if (href.includes('/cdn-cgi/l/email-protection')) {
      const email = decodeCloudflareEmail(href.split('#')[1] ?? '');
      if (email) {
        collected.emails.push(email);
        return `[${text && !text.includes('email') ? text : email}](mailto:${email})`;
      }
      return text;
    }
    if (/\.(pdf|docx?|xlsx?|zip|mp3)(\?|$)/i.test(href)) collected.files.push({ href, label: text });
    if (!text) return '';
    return `[${text}](${href})`;
  });

  s = s
    .replace(/<h2[^>]*class="wsite-content-title"[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n')
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, lvl, inner) => `\n\n${'#'.repeat(Number(lvl))} ${inner}\n\n`)
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, (_m, _tag, inner) => (inner.trim() ? `**${inner}**` : ''))
    .replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, (_m, _tag, inner) => (inner.trim() ? `*${inner}*` : ''))
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|td|table|ul|ol)>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  return decodeEntities(s)
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/(\n---\n)(\s*\n---\n)+/g, '$1')   // collapse repeated separators
    .replace(/\*\*\s*\*\*/g, '')
    .trim();
}

function frontmatter(obj) {
  const esc = (v) => `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  const lines = ['---'];
  for (const [k, v] of Object.entries(obj)) {
    if (v === null || v === undefined || (Array.isArray(v) && !v.length)) continue;
    if (Array.isArray(v)) {
      lines.push(`${k}:`);
      for (const item of v) lines.push(`  - ${esc(item)}`);
    } else lines.push(`${k}: ${esc(v)}`);
  }
  lines.push('---');
  return lines.join('\n');
}

/**
 * Wording the station asked us to change after the capture was taken.
 *
 * This file regenerates content/pages/*.md from capture/ and overwrites
 * whatever is there, so a hand-edit to the markdown survives exactly until the
 * next `npm run content`. Corrections belong here instead, where they're
 * reapplied every run and it's obvious the site's text differs from the
 * archive. capture/ itself stays untouched — it's the record of what the old
 * site actually said.
 *
 * Each entry is [slug, find, replace] and must match exactly once; a miss is
 * reported so a stale override doesn't fail silently.
 */
const OVERRIDES = [
  // Requested July 2026 — the station prefers "current affairs programme".
  ['open-door', 'half-hour newsmagazine', 'half-hour current affairs programme'],

  // Annual membership went from $20 to $25 in July 2026. The one-time $20
  // training fee in the same sentence is unchanged, so these match the longer
  // phrase rather than the bare figure.
  ['volunteer', 'annual membership fee of $20', 'annual membership fee of $25'],
  ['join-a-team', 'annual membership fee of $20', 'annual membership fee of $25'],
];

function applyOverrides(slug, body, misses) {
  let out = body;
  for (const [target, find, replace] of OVERRIDES) {
    if (target !== slug) continue;
    if (!out.includes(find)) {
      misses.push(`${slug}: "${find}" not found`);
      continue;
    }
    out = out.replaceAll(find, replace);
  }
  return out;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const report = [];
  const overrideMisses = [];

  for (const [file, slug, title] of KEEP) {
    const html = await readFile(join(CAPTURE, file), 'utf8');
    const collected = { images: [], files: [], emails: [] };
    const body = applyOverrides(slug, toMarkdown(contentRegion(html), collected), overrideMisses);

    const description = decodeEntities(
      html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''
    );
    const iframes = [...contentRegion(html).matchAll(/<iframe[^>]*src="([^"]+)"/gi)]
      .map((m) => m[1])
      .filter((src) => !src.includes('generateMap.php'));

    const md =
      frontmatter({
        title,
        slug,
        description,
        sourcePage: `/${file}`,
        images: collected.images.map((i) => i.src),
        files: [...new Set(collected.files.map((f) => f.href))],
        emails: [...new Set(collected.emails)],
        embeds: iframes,
      }) + '\n\n' + body + '\n';

    await writeFile(join(OUT, `${slug}.md`), md);
    report.push({ slug, chars: body.length, images: collected.images.length, files: collected.files.length, embeds: iframes.length });
  }

  console.log('slug                     chars  imgs  files  embeds');
  for (const r of report.sort((a, b) => b.chars - a.chars)) {
    console.log(
      `${r.slug.padEnd(22)} ${String(r.chars).padStart(6)} ${String(r.images).padStart(5)} ` +
      `${String(r.files).padStart(6)} ${String(r.embeds).padStart(7)}`
    );
  }
  console.log(`\nWrote ${report.length} pages to content/pages/`);
  console.log(`Applied ${OVERRIDES.length} editorial override(s).`);
  for (const miss of overrideMisses) console.log(`  MISS — ${miss} (stale override?)`);
  console.log(`Discarded ${Object.keys(DISCARD).length} pages:`);
  for (const [file, why] of Object.entries(DISCARD)) console.log(`  ${file.padEnd(30)} ${why}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(err); process.exit(1); });
}
