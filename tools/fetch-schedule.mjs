// Reads the station's published Google Sheet schedule and turns it into JSON.
//
// The sheet is the volunteers' working document and stays that way — this just
// parses it. The same logic becomes the build-time loader for /schedule.
//
// Note: the sheet's `pubhtml` view (the one currently iframed into the Weebly
// site) is now a JavaScript-rendered shell and returns no table to a plain HTTP
// fetch. The `output=csv` export of the same published sheet returns real data,
// so that is what we read.
//
//   node tools/fetch-schedule.mjs            # writes content/schedule.json
//   node tools/fetch-schedule.mjs --print    # dump to stdout instead

import { writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const PUBLISHED_ID =
  '2PACX-1vRw7rKAtw8z0W4-4LUD20pHNTiPIZAx73yS5UIGH7YfXbzAkLzjZv65NPf7NvX6oawBXt3Lpmco8By0';

export const SCHEDULE_CSV_URL =
  `https://docs.google.com/spreadsheets/d/e/${PUBLISHED_ID}/pub?gid=0&single=true&output=csv`;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Minimal RFC4180 CSV reader — the sheet has quoted fields with commas. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (ch !== '\r') field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.map((r) => r.map((c) => c.replace(/​/g, '').trim()));
}

/**
 * The sheet writes 12-hour times with no AM/PM ("7:00" appears twice). The grid
 * is chronological, so resolve each time to the earliest 24-hour reading that is
 * still at or after the previous row. Times past midnight roll into hour 24+.
 */
export function to24Hour(label, previousMinutes) {
  const m = label.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const hour12 = Number(m[1]) % 12;
  const minute = Number(m[2]);
  for (const base of [hour12 * 60 + minute, (hour12 + 12) * 60 + minute, (hour12 + 24) * 60 + minute]) {
    if (previousMinutes === null || base >= previousMinutes) return base;
  }
  return null;
}

export function formatMinutes(total) {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseSchedule(csvText) {
  const rows = parseCsv(csvText).filter((r) => r.some((c) => c));
  const headerIndex = rows.findIndex(
    (r) => DAYS.filter((d) => r.some((c) => c.toLowerCase() === d.toLowerCase())).length >= 5
  );
  if (headerIndex === -1) throw new Error('Could not locate the day-of-week header row');

  const header = rows[headerIndex];
  const dayColumns = {};
  for (const day of DAYS) {
    const idx = header.findIndex((c) => c.toLowerCase() === day.toLowerCase());
    if (idx !== -1) dayColumns[day] = idx;
  }
  const timeColumn = header.findIndex((c) => /^time$/i.test(c));

  // Walk the grid top to bottom. A blank cell continues the programme above it —
  // that is how the sheet represents a merged multi-slot block.
  const open = {}; // day -> block currently being extended
  const byDay = Object.fromEntries(DAYS.map((d) => [d, []]));
  let previousMinutes = null;
  let slotCount = 0;

  for (let i = headerIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    const label = (timeColumn >= 0 ? row[timeColumn] : row[0]) || '';
    const minutes = to24Hour(label, previousMinutes);
    if (minutes === null) continue;
    previousMinutes = minutes;

    for (const [day, col] of Object.entries(dayColumns)) {
      const cell = (row[col] || '').trim();
      if (cell) {
        const block = { programme: cell, startMinutes: minutes, endMinutes: minutes, slots: 1 };
        byDay[day].push(block);
        open[day] = block;
        slotCount++;
      } else if (open[day]) {
        open[day].endMinutes = minutes;
        open[day].slots++;
        slotCount++;
      }
    }
  }

  // Close each block at the start of the next one; the last runs to the grid end.
  const gridEnd = previousMinutes === null ? 0 : previousMinutes + 30;
  for (const day of DAYS) {
    const blocks = byDay[day];
    blocks.forEach((b, idx) => {
      b.endMinutes = idx + 1 < blocks.length ? blocks[idx + 1].startMinutes : gridEnd;
      b.start = formatMinutes(b.startMinutes);
      b.end = formatMinutes(b.endMinutes);
      b.durationMinutes = b.endMinutes - b.startMinutes;
      delete b.slots;
    });
  }

  const programmes = [...new Set(Object.values(byDay).flat().map((b) => b.programme))].sort(
    (a, b) => a.localeCompare(b)
  );

  return { source: SCHEDULE_CSV_URL, days: DAYS, byDay, programmes, slotCount };
}

export async function fetchSchedule() {
  const res = await fetch(SCHEDULE_CSV_URL);
  if (!res.ok) throw new Error(`Schedule sheet fetch failed: HTTP ${res.status}`);
  return parseSchedule(await res.text());
}

async function main() {
  const schedule = await fetchSchedule();

  if (process.argv.includes('--print')) {
    for (const day of schedule.days) {
      console.log(`\n=== ${day} ===`);
      for (const b of schedule.byDay[day]) {
        const dur = b.durationMinutes >= 60
          ? `${(b.durationMinutes / 60).toFixed(b.durationMinutes % 60 ? 1 : 0)}h`
          : `${b.durationMinutes}m`;
        console.log(`  ${b.start}–${b.end}  ${dur.padEnd(5)} ${b.programme}`);
      }
    }
    console.log(`\n${schedule.programmes.length} distinct programmes across ${schedule.slotCount} half-hour slots`);
    console.log('\nPROGRAMMES:\n  ' + schedule.programmes.join('\n  '));
    return;
  }

  await mkdir(join(ROOT, 'content'), { recursive: true });
  await writeFile(join(ROOT, 'content', 'schedule.json'), JSON.stringify(schedule, null, 2));
  console.log(
    `Wrote content/schedule.json — ${schedule.programmes.length} programmes, ${schedule.slotCount} slots`
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
