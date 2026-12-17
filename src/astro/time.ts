/** Offset (ms) of an IANA zone from UTC at a given instant. */
function zoneOffset(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(instant));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/**
 * Convert a wall-clock date/time ("YYYY-MM-DD", "HH:MM") in a place to a UTC Date.
 * `zone` is an IANA zone name, or a fixed offset in hours (e.g. 5.5).
 */
export function localToUtc(date: string, time: string, zone: string | number): Date {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  if (typeof zone === 'number') return new Date(wall - zone * 3600 * 1000);
  let guess = wall - zoneOffset(wall, zone);
  guess = wall - zoneOffset(guess, zone); // second pass settles DST edges
  return new Date(guess);
}
