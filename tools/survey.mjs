// Diagnostic: how much real content does each captured page actually have?
// Weebly wraps ~90KB of chrome around every page, so raw file size tells you nothing.
// This isolates #wsite-content and measures what's inside it.

import { readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CAPTURE = join(dirname(fileURLToPath(import.meta.url)), '..', 'capture');

// #wsite-content ... up to the footer wrapper that follows it on every page.
function contentRegion(html) {
  const marker = html.indexOf('id="wsite-content"');
  if (marker === -1) return '';
  // Start after the opening tag, or its attributes count as ~58 chars of "content".
  const start = html.indexOf('>', marker) + 1;
  const end = html.indexOf('<div class="footer-wrap">', start);
  return html.slice(start, end === -1 ? html.length : end);
}

function textOf(fragment) {
  return fragment
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const files = (await readdir(CAPTURE, { recursive: true })).filter((f) => f.endsWith('.html'));
const rows = [];

for (const file of files) {
  const html = await readFile(join(CAPTURE, file), 'utf8');
  const region = contentRegion(html);
  const text = textOf(region);
  rows.push({
    page: file.replace(/\\/g, '/'),
    title: (html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').replace(' - CHMR-FM - Newfoundland\'s Only Alternative', '').trim(),
    chars: text.length,
    imgs: (region.match(/<img/g) || []).length,
    iframes: (region.match(/<iframe/g) || []).length,
    tables: (region.match(/<table/g) || []).length,
    customHtml: (region.match(/wcustomhtml/g) || []).length,
    links: (region.match(/<a /g) || []).length,
  });
}

rows.sort((a, b) => a.chars - b.chars);

const empty = rows.filter((r) => r.chars === 0);
const thin = rows.filter((r) => r.chars > 0 && r.chars < 200);
const real = rows.filter((r) => r.chars >= 200);

console.log(`TOTAL PAGES: ${rows.length}`);
console.log(`  EMPTY  (0 chars of content):   ${empty.length}`);
console.log(`  THIN   (<200 chars):           ${thin.length}`);
console.log(`  REAL   (>=200 chars):          ${real.length}`);

console.log('\n=== EMPTY PAGES ===');
for (const r of empty) console.log(`  ${r.page}`);

console.log('\n=== THIN PAGES ===');
for (const r of thin) console.log(`  ${String(r.chars).padStart(4)}  ${r.page}`);

console.log('\n=== PAGES WITH REAL CONTENT ===');
console.log('chars  img ifr tbl chtml  page');
for (const r of real) {
  console.log(
    `${String(r.chars).padStart(5)}  ${String(r.imgs).padStart(3)} ${String(r.iframes).padStart(3)} ` +
    `${String(r.tables).padStart(3)} ${String(r.customHtml).padStart(5)}  ${r.page}`
  );
}
