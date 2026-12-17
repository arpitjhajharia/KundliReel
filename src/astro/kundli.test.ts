import { describe, expect, it } from 'vitest';
import * as Astronomy from 'astronomy-engine';
import { computeKundli, currentDasha, nakshatraOf } from './kundli';
import { obliquity, tropicalAscendant } from './ephemeris';
import { localToUtc } from './time';

describe('time conversion', () => {
  it('handles IANA zones and fixed offsets', () => {
    expect(localToUtc('1990-06-15', '10:30', 'Asia/Kolkata').toISOString()).toBe('1990-06-15T05:00:00.000Z');
    expect(localToUtc('2021-07-01', '12:00', 'America/New_York').toISOString()).toBe('2021-07-01T16:00:00.000Z');
    expect(localToUtc('2021-01-01', '12:00', 'America/New_York').toISOString()).toBe('2021-01-01T17:00:00.000Z');
    expect(localToUtc('2000-01-01', '05:30', 5.5).toISOString()).toBe('2000-01-01T00:00:00.000Z');
  });
});

describe('sidereal positions', () => {
  // Makar Sankranti 2024: Sun entered sidereal Capricorn on 15 Jan 2024, ~02:54 IST.
  it('Sun crosses into sidereal Capricorn at Makar Sankranti 2024', () => {
    const at = (iso: string) => computeKundli({ utc: new Date(iso), latitude: 28.6, longitude: 77.2 }).planets.Sun.sign;
    expect(at('2024-01-14T18:00:00Z')).toBe(8); // Sagittarius, ~3h before
    expect(at('2024-01-15T00:00:00Z')).toBe(9); // Capricorn, ~3h after
  });

  it('Rahu and Ketu are always opposite', () => {
    const k = computeKundli({ utc: new Date('1995-03-10T08:00:00Z'), latitude: 19, longitude: 72.8 });
    const diff = Math.abs(k.planets.Rahu.longitude - k.planets.Ketu.longitude);
    expect(Math.abs(diff - 180)).toBeLessThan(1e-9);
  });
});

describe('ascendant', () => {
  it('lies on the eastern horizon', () => {
    for (const [iso, lat, lon] of [
      ['1990-06-15T05:00:00Z', 28.61, 77.21],
      ['1985-12-01T20:15:00Z', 51.5, -0.12],
      ['2003-03-21T11:00:00Z', -33.87, 151.2],
      ['1970-09-09T02:00:00Z', 40.7, -74],
    ] as const) {
      const date = new Date(iso);
      const asc = tropicalAscendant(date, lat, lon) * Math.PI / 180;
      const eps = obliquity(date) * Math.PI / 180;
      const ra = Math.atan2(Math.sin(asc) * Math.cos(eps), Math.cos(asc));
      const dec = Math.asin(Math.sin(asc) * Math.sin(eps));
      const hor = Astronomy.Horizon(date, new Astronomy.Observer(lat, lon, 0),
        (((ra * 180) / Math.PI + 360) % 360) / 15, (dec * 180) / Math.PI);
      expect(Math.abs(hor.altitude)).toBeLessThan(0.1);
      expect(hor.azimuth).toBeGreaterThan(0);
      expect(hor.azimuth).toBeLessThan(180); // eastern half
    }
  });
});

describe('vimshottari dasha', () => {
  it('starts with the Moon nakshatra lord and spans 120 years', () => {
    const k = computeKundli({ utc: new Date('1990-06-15T05:00:00Z'), latitude: 28.61, longitude: 77.21 });
    const nak = nakshatraOf(k.planets.Moon.longitude);
    const lords = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
    expect(k.dashas[0].lord).toBe(lords[nak.index % 9]);
    const span = (k.dashas[8].end.getTime() - k.dashas[0].start.getTime()) / (365.2425 * 864e5);
    expect(span).toBeLessThanOrEqual(120);
    expect(span).toBeGreaterThan(120 - 20);
    const { maha, antar } = currentDasha(k, new Date('2026-12-17'));
    expect(maha).toBeDefined();
    expect(antar).toBeDefined();
    expect(antar!.start >= maha.start || maha === k.dashas[0]).toBe(true);
  });
});
