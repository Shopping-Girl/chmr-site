// Phase 0 — archive www.chmr.ca before it goes away.
// Downloads every page in sitemap.xml plus every /uploads/... asset they reference,
// and writes a manifest describing what was captured.
//
//   node tools/capture.mjs
//
// Safe to re-run: existing files are skipped unless --force is passed.

import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'capture');
const ORIGIN = 'https://www.chmr.ca';
const FORCE = process.argv.includes('--force');

// Weebly's theme files aren't in the sitemap but we want them as design reference.
const EXTRA_FILES = [
  '/sitemap.xml',
  '/robots.txt',
  '/files/main_style.css',
  '/files/theme/custom.js',
  '/files/theme/plugins.js',
  '/files/templateArtifacts.js',
];

const CONCURRENCY = 6;

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function fetchBuffer(url, { retries = 3 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'chmr-archive/1.0 (site migration)' },
        redirect: 'follow',
      });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`);
        err.status = res.status;
        throw err;
      }
      return {
        buffer: Buffer.from(await res.arrayBuffer()),
        contentType: res.headers.get('content-type') || '',
      };
    } catch (err) {
      // 404s are a real answer, not a transient failure — don't burn retries on them.
      if (err.status === 404 || attempt > retries) throw err;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

// "/uploads/4/0/4/1/40417335/foo.png?1774223771" -> "uploads/4/0/4/1/40417335/foo.png"
function localPathFor(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  return clean.replace(/^\//, '') || 'index.html';
}

// Weebly keeps a full-resolution sibling next to resized images: foo.png -> foo_orig.png
function origVariant(urlPath) {
  const m = urlPath.split('?')[0].match(/^(.*)(\.(?:jpe?g|png|gif|webp))$/i);
  if (!m || m[1].endsWith('_orig')) return null;
  return `${m[1]}_orig${m[2]}`;
}

async function save(relPath, buffer) {
  const dest = join(OUT, relPath);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buffer);
  return dest;
}

async function pool(items, worker) {
  const results = [];
  let cursor = 0;
  const runners = Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}

async function getOrFetch(urlPath) {
  const rel = localPathFor(urlPath);
  const dest = join(OUT, rel);
  if (!FORCE && (await exists(dest))) {
    return { rel, buffer: await readFile(dest), cached: true };
  }
  const { buffer } = await fetchBuffer(ORIGIN + urlPath);
  await save(rel, buffer);
  return { rel, buffer, cached: false };
}

async function main() {
  console.log('Fetching sitemap...');
  const { buffer: sitemapBuf } = await fetchBuffer(`${ORIGIN}/sitemap.xml`);
  const sitemapXml = sitemapBuf.toString('utf8');
  const pageUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].replace(ORIGIN, ''))
    .filter((p) => p.startsWith('/'));
  console.log(`  ${pageUrls.length} pages listed`);

  console.log('Downloading support files...');
  const support = [];
  await pool(EXTRA_FILES, async (p) => {
    try {
      const { rel, cached } = await getOrFetch(p);
      support.push({ path: p, saved: rel, cached });
    } catch (err) {
      console.warn(`  ! ${p}: ${err.message}`);
      support.push({ path: p, error: err.message });
    }
  });

  console.log('Downloading pages...');
  const assetRefs = new Set();
  const pages = await pool(pageUrls, async (p) => {
    try {
      const { rel, buffer, cached } = await getOrFetch(p);
      const html = buffer.toString('utf8');
      for (const m of html.matchAll(/(?:src|href)="(\/uploads\/[^"]+)"/g)) {
        assetRefs.add(m[1]);
      }
      const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? '';
      process.stdout.write(cached ? '.' : '+');
      return { url: p, saved: rel, title, bytes: buffer.length };
    } catch (err) {
      process.stdout.write('!');
      return { url: p, error: err.message };
    }
  });
  console.log(`\n  ${pages.filter((p) => !p.error).length}/${pageUrls.length} pages saved`);
  console.log(`  ${assetRefs.size} distinct /uploads references found`);

  console.log('Downloading assets (plus _orig variants where they exist)...');
  const assets = await pool([...assetRefs].sort(), async (ref) => {
    const record = { ref };
    try {
      const { rel, buffer, cached } = await getOrFetch(ref);
      record.saved = rel;
      record.bytes = buffer.length;
      process.stdout.write(cached ? '.' : '+');
    } catch (err) {
      record.error = err.message;
      process.stdout.write('!');
      return record;
    }
    const orig = origVariant(ref);
    if (orig) {
      try {
        const { rel, buffer } = await getOrFetch(orig);
        record.orig = rel;
        record.origBytes = buffer.length;
        process.stdout.write('o');
      } catch {
        // No _orig sibling — normal for images uploaded at final size.
      }
    }
    return record;
  });
  console.log(`\n  ${assets.filter((a) => !a.error).length}/${assets.length} assets saved`);
  console.log(`  ${assets.filter((a) => a.orig).length} had full-resolution _orig variants`);

  const manifest = {
    capturedFrom: ORIGIN,
    pageCount: pages.length,
    assetCount: assets.length,
    support,
    pages,
    assets,
  };
  await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));

  const failed = [...pages, ...assets].filter((r) => r.error);
  console.log(`\nManifest: capture/manifest.json`);
  if (failed.length) {
    console.log(`\n${failed.length} failures:`);
    for (const f of failed) console.log(`  ${f.url || f.ref} -> ${f.error}`);
  } else {
    console.log('No failures.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
