/**
 * Date helpers for the booking window. All appointment dates are handled as
 * calendar dates ("YYYY-MM-DD") in the server's local timezone — there is no
 * time-of-day component on the date column; the slot string carries the time.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Today at local midnight. */
export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** "YYYY-MM-DD" for a Date. */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return toDateKey(startOfToday());
}

/** Parse "YYYY-MM-DD" to a local-midnight Date, or null if malformed. */
export function parseDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setHours(0, 0, 0, 0);
  if (toDateKey(d) !== key) return null; // rejects e.g. 2026-02-31
  return d;
}

/** The N-day booking window starting today, as date keys. */
export function bookingWindowKeys(days: number): string[] {
  const base = startOfToday();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    return toDateKey(d);
  });
}

export function isWithinBookingWindow(key: string, days: number): boolean {
  return bookingWindowKeys(days).includes(key);
}

export interface DayMeta {
  key: string;
  dom: number;
  mon: string;
  wd: string;
  wdl: string;
  label: string;
}

export function describeDay(key: string, offsetFromToday?: number): DayMeta {
  const d = parseDateKey(key) ?? startOfToday();
  const label =
    offsetFromToday === 0
      ? 'Today'
      : offsetFromToday === 1
        ? 'Tomorrow'
        : `${WD[d.getDay()]} ${d.getDate()}`;
  return {
    key,
    dom: d.getDate(),
    mon: MONTHS[d.getMonth()],
    wd: WD[d.getDay()],
    wdl: WDL[d.getDay()],
    label,
  };
}
