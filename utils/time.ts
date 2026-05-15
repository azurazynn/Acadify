const MAX_SORT_MINUTES = 24 * 60 + 999;

export function parseClockTime(value?: string | null): number {
  if (!value || typeof value !== 'string') return MAX_SORT_MINUTES;

  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);

  if (match) {
    let hours = Number(match[1]);
    const minutes = Number(match[2] ?? 0);
    const period = match[3]?.toUpperCase();

    if (Number.isNaN(hours) || Number.isNaN(minutes)) return MAX_SORT_MINUTES;
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    return hours * 60 + minutes;
  }

  const date = new Date(trimmed);
  if (!Number.isNaN(date.getTime())) {
    return date.getHours() * 60 + date.getMinutes();
  }

  return MAX_SORT_MINUTES;
}

export function parseDateTimeMinutes(value?: string | null, fallback = 24 * 60 - 1): number {
  if (!value) return fallback;

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    const minutes = date.getHours() * 60 + date.getMinutes();
    return minutes === 0 && /^\d{4}-\d{2}-\d{2}$/.test(value) ? fallback : minutes;
  }

  const clockMinutes = parseClockTime(value);
  return clockMinutes >= MAX_SORT_MINUTES ? fallback : clockMinutes;
}

export function formatTimeLabel(value?: string | null, fallback = 'Any time'): string {
  if (!value) return fallback;

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  return value;
}

export function isSameCalendarDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}
