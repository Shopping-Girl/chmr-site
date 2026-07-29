// Print the readable content of a captured page: node tools/dump.mjs monday.html
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CAPTURE = join(dirname(fileURLToPath(import.meta.url)), '..', 'capture');
const html = await readFile(join(CAPTURE, process.argv[2]), 'utf8');

const start = html.indexOf('id="wsite-content"');
const end = html.indexOf('<div class="footer-wrap">', start);
let region = html.slice(start, end === -1 ? html.length : end);

// Surface the structural bits that matter before flattening to text.
const embeds = [...region.matchAll(/<iframe[^>]*src="([^"]+)"/g)].map((m) => m[1]);
const images = [...region.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]);
const links = [...region.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
  .map((m) => `${m[2].replace(/<[^>]+>/g, '').trim()} -> ${m[1]}`)
  .filter((l) => !l.startsWith(' ->'));

const text = region
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<\/(p|div|tr|h[1-6]|li)>/gi, '\n')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/td>/gi, ' | ')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&#39;/g, "'")
  .replace(/&quot;/g, '"')
  .split('\n')
  .map((l) => l.replace(/\s+/g, ' ').trim())
  .filter(Boolean)
  .join('\n');

console.log('===== TEXT =====');
console.log(text);
if (images.length) console.log('\n===== IMAGES =====\n' + images.join('\n'));
if (embeds.length) console.log('\n===== IFRAMES =====\n' + embeds.join('\n'));
if (links.length) console.log('\n===== LINKS =====\n' + links.join('\n'));
