import * as Astronomy from 'astronomy-engine';
import type { PlanetId } from './constants';

const norm = (deg: number) => ((deg % 360) + 360) % 360;
const rad = Math.PI / 180;

/** Julian centuries since J2000.0 (TT ≈ UT is fine at this precision). */
export function centuriesSinceJ2000(date: Date): number {
  return Astronomy.MakeTime(date).tt / 36525;
}

/**
 * Lahiri (Chitrapaksha) ayanamsa in degrees.
 * Linear-plus-quadratic fit; accurate to well under an arcminute for 1900–2100.
 */
export function lahiriAyanamsa(date: Date): number {
  const T = centuriesSinceJ2000(date);
  return 23.85306 + 1.39722 * T + 0.00018 * T * T;
}

/** Mean obliquity of the ecliptic (degrees). */
export function obliquity(date: Date): number {
  const T = centuriesSinceJ2000(date);
  return 23.4392911 - 0.0130042 * T - 1.64e-7 * T * T + 5.04e-7 * T * T * T;
}

/** Mean longitude of the Moon's ascending node (Rahu), tropical degrees. */
export function meanNode(date: Date): number {
  const T = centuriesSinceJ2000(date);
  return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441);
}

const BODY: Partial<Record<PlanetId, Astronomy.Body>> = {
  Mars: Astronomy.Body.Mars,
  Mercury: Astronomy.Body.Mercury,
  Jupiter: Astronomy.Body.Jupiter,
  Venus: Astronomy.Body.Venus,
  Saturn: Astronomy.Body.Saturn,
};

/** Geocentric tropical ecliptic longitude (true equinox of date) plus a retrograde flag. */
export function tropicalLongitude(planet: PlanetId, date: Date): { lon: number; retro: boolean } {
  if (planet === 'Sun') return { lon: Astronomy.SunPosition(date).elon, retro: false };
  if (planet === 'Moon') return { lon: Astronomy.EclipticGeoMoon(date).lon, retro: false };
  if (planet === 'Rahu') return { lon: meanNode(date), retro: true };
  if (planet === 'Ketu') return { lon: norm(meanNode(date) + 180), retro: true };
  const body = BODY[planet]!;
  const at = (d: Date) => Astronomy.Ecliptic(Astronomy.GeoVector(body, d, true)).elon;
  const lon = at(date);
  const later = at(new Date(date.getTime() + 6 * 3600 * 1000));
  let delta = later - lon;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return { lon, retro: delta < 0 };
}

/** Tropical ascendant (degrees) for an instant and place. East longitude positive. */
export function tropicalAscendant(date: Date, latitude: number, longitude: number): number {
  const gast = Astronomy.SiderealTime(date); // hours
  const ramc = norm(gast * 15 + longitude) * rad;
  const eps = obliquity(date) * rad;
  const phi = latitude * rad;
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  return norm(asc / rad);
}

export { norm };
