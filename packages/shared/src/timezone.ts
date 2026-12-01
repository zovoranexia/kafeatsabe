import { LOCALE_MAP, type Locale } from './locales';

/** All displayed times use Dili time (UTC+09:00, no DST). Timestamps are stored as UTC. */
export const TIMEZONE = 'Asia/Dili';

export const CAFE_HOURS = {
  /** 0 = Sunday … 6 = Saturday — open every day */
  days: [0, 1, 2, 3, 4, 5, 6],
  openMinutes: 6 * 60,
  closeMinutes: 22 * 60,
} as const;

const WEEKDAY: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Wall-clock parts of `date` in Asia/Dili. */
export function diliParts(date: Date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour12: false,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0';
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    weekday: WEEKDAY[get('weekday')] ?? 0,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
  };
}

export interface CafeStatus {
  open: boolean;
  /** "06:00" or "22:00" — the next time the status flips, in Dili time */
  nextChange: string;
}

const hhmm = (mins: number) =>
  `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

/** Live "Open now / Closed" status, evaluated against Asia/Dili (Mon–Sun 06:00–22:00). */
export function getCafeStatus(now: Date = new Date()): CafeStatus {
  const { weekday, minutesOfDay } = diliParts(now);
  const openToday = (CAFE_HOURS.days as readonly number[]).includes(weekday);
  const open =
    openToday && minutesOfDay >= CAFE_HOURS.openMinutes && minutesOfDay < CAFE_HOURS.closeMinutes;
  return { open, nextChange: hhmm(open ? CAFE_HOURS.closeMinutes : CAFE_HOURS.openMinutes) };
}

type DateInput = Date | string | number;

/** Format a date + time in Dili time, e.g. "12 Dec 2026, 14:30". */
export function formatDiliDateTime(value: DateInput, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(LOCALE_MAP[locale].bcp47, {
    timeZone: TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: false,
  }).format(new Date(value));
}

export function formatDiliDate(value: DateInput, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(LOCALE_MAP[locale].bcp47, {
    timeZone: TIMEZONE,
    dateStyle: 'long',
  }).format(new Date(value));
}

export function formatDiliTime(value: DateInput, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(LOCALE_MAP[locale].bcp47, {
    timeZone: TIMEZONE,
    timeStyle: 'short',
    hour12: false,
  }).format(new Date(value));
}

/**
 * Convert a "datetime-local" input value ("2026-12-12T14:30") typed in Dili time to a UTC ISO string.
 * Dili is a fixed UTC+09:00 offset, so this is exact.
 */
export function diliLocalToUtcIso(local: string): string {
  const withSeconds = local.length === 16 ? `${local}:00` : local;
  return new Date(`${withSeconds}+09:00`).toISOString();
}

/** Inverse of diliLocalToUtcIso — for filling a datetime-local input. */
export function utcToDiliLocal(value: DateInput): string {
  const p = diliParts(new Date(value));
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}
