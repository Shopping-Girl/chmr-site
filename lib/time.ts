/**
 * The station is in Newfoundland (UTC-3:30, and it observes DST). Build servers
 * and edge nodes are not, so anything that says "today" must be resolved in the
 * station's own timezone or it will be wrong for part of every day.
 */
export const STATION_TIMEZONE = 'America/St_Johns';

const DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: STATION_TIMEZONE,
  weekday: 'long',
});

/** Day name as the station experiences it, e.g. "Monday". */
export function stationToday(now: Date = new Date()): string {
  return DAY_FORMATTER.format(now);
}

const MINUTE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: STATION_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** Minutes since midnight in the station's own timezone, e.g. 17:30 -> 1050. */
export function stationMinutesSinceMidnight(now: Date = new Date()): number {
  const parts = MINUTE_FORMATTER.formatToParts(now);
  let hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  if (hour === 24) hour = 0; // some ICU implementations format midnight as "24:00"
  return hour * 60 + minute;
}

/** "13:30" -> "1:30 PM" */
export function displayTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h < 12 || h === 24 ? 'AM' : 'PM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** 90 -> "1.5h", 30 -> "30m" */
export function displayDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = minutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)}h`;
}
