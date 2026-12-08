/**
 * Timezones without a server: the browser (and Node) ship the IANA timezone
 * database, including historical daylight-saving rules, through Intl.
 */

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(tz: string) {
  let f = formatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    formatters.set(tz, f);
  }
  return f;
}

/** Minutes the zone is ahead of UTC at a UTC instant. */
export function zoneOffsetMinutes(utcMs: number, tz: string) {
  const parts = Object.fromEntries(formatter(tz).formatToParts(new Date(utcMs)).map((p) => [p.type, p.value]));
  const d = new Date(0);
  d.setUTCFullYear(+parts.year, +parts.month - 1, +parts.day);
  d.setUTCHours(+parts.hour, +parts.minute, +parts.second, 0);
  return Math.round((+d - Math.floor(utcMs / 1000) * 1000) / 60000);
}

/** Convert a local wall-clock date and time in a timezone to a UTC instant. */
export function localToUtc(date: string, time: string, tz: string) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const wall = new Date(0);
  wall.setUTCFullYear(y, m - 1, d);
  wall.setUTCHours(hh, mm, 0, 0);
  let offset = zoneOffsetMinutes(+wall, tz);
  let utc = +wall - offset * 60000;
  const second = zoneOffsetMinutes(utc, tz);
  if (second !== offset) {
    offset = second;
    utc = +wall - offset * 60000;
  }
  return { utc: new Date(utc), offsetMinutes: offset };
}

export function formatOffset(minutes: number) {
  const sign = minutes < 0 ? '−' : '+';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}

export function allTimezones(): string[] {
  const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
  return intl.supportedValuesOf?.('timeZone') ?? ['UTC'];
}

export function userTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** "Wed 9 Dec, 3:41 pm" in a given zone (the viewer's by default). */
export function formatWhen(d: Date, tz?: string, withYear = false) {
  return d.toLocaleString('en-GB', {
    timeZone: tz, weekday: 'short', day: 'numeric', month: 'short',
    year: withYear ? 'numeric' : undefined, hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export function formatDate(d: Date, tz?: string) {
  return d.toLocaleDateString('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDay(d: Date, tz?: string) {
  return d.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' });
}

/** Whole years between two dates. */
export function ageAt(birth: Date, at: Date) {
  let age = at.getUTCFullYear() - birth.getUTCFullYear();
  const m = at.getUTCMonth() - birth.getUTCMonth();
  if (m < 0 || (m === 0 && at.getUTCDate() < birth.getUTCDate())) age--;
  return age;
}
