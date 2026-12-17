import {
  DASHA_ORDER, DASHA_YEARS, EXALTATION, NAKSHATRAS, PLANETS, SIGN_LORD,
  type PlanetId,
} from './constants';
import { lahiriAyanamsa, norm, tropicalAscendant, tropicalLongitude } from './ephemeris';

export interface BirthInput {
  /** Birth instant in UTC. */
  utc: Date;
  latitude: number;
  /** East positive. */
  longitude: number;
}

export type Dignity = 'exalted' | 'debilitated' | 'own' | 'neutral';

export interface PlanetPlacement {
  planet: PlanetId;
  /** Sidereal longitude 0–360. */
  longitude: number;
  sign: number;
  degreeInSign: number;
  /** Whole-sign house, 1–12. */
  house: number;
  nakshatra: string;
  pada: number;
  retrograde: boolean;
  dignity: Dignity;
}

export interface DashaPeriod {
  lord: PlanetId;
  start: Date;
  end: Date;
  sub?: DashaPeriod[];
}

export interface Kundli {
  input: BirthInput;
  ayanamsa: number;
  ascendant: { longitude: number; sign: number; degreeInSign: number; nakshatra: string };
  planets: Record<PlanetId, PlanetPlacement>;
  /** Planets in each house (index 0 = house 1). */
  houses: PlanetId[][];
  /** Sign occupying each house (index 0 = house 1). */
  houseSigns: number[];
  dashas: DashaPeriod[];
}

const YEAR_MS = 365.2425 * 24 * 3600 * 1000;
const NAK_SPAN = 360 / 27;

export function nakshatraOf(lon: number) {
  const idx = Math.floor(lon / NAK_SPAN);
  const within = lon - idx * NAK_SPAN;
  return { index: idx, name: NAKSHATRAS[idx], pada: Math.floor(within / (NAK_SPAN / 4)) + 1, fraction: within / NAK_SPAN };
}

export function dignityOf(planet: PlanetId, sign: number): Dignity {
  const ex = EXALTATION[planet];
  if (ex !== undefined) {
    if (sign === ex) return 'exalted';
    if (sign === (ex + 6) % 12) return 'debilitated';
  }
  if (SIGN_LORD[sign] === planet) return 'own';
  return 'neutral';
}

/** Vimshottari mahadashas (with antardashas) from birth, covering ~120 years. */
export function vimshottari(moonLon: number, birth: Date): DashaPeriod[] {
  const nak = nakshatraOf(moonLon);
  const firstIdx = nak.index % 9;
  const periods: DashaPeriod[] = [];
  // Back-date the first period's start so its full length is known, then clip to birth.
  const firstYears = DASHA_YEARS[DASHA_ORDER[firstIdx]];
  let cursor = birth.getTime() - nak.fraction * firstYears * YEAR_MS;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(firstIdx + i) % 9];
    const len = DASHA_YEARS[lord] * YEAR_MS;
    const start = cursor;
    const end = cursor + len;
    const sub: DashaPeriod[] = [];
    let subCursor = start;
    for (let j = 0; j < 9; j++) {
      const subLord = DASHA_ORDER[(DASHA_ORDER.indexOf(lord) + j) % 9];
      const subLen = (len * DASHA_YEARS[subLord]) / 120;
      sub.push({ lord: subLord, start: new Date(subCursor), end: new Date(subCursor + subLen) });
      subCursor += subLen;
    }
    periods.push({ lord, start: new Date(Math.max(start, birth.getTime())), end: new Date(end), sub });
    cursor = end;
  }
  return periods;
}

export function currentDasha(k: Kundli, at = new Date()) {
  const maha = k.dashas.find((d) => at >= d.start && at < d.end) ?? k.dashas[k.dashas.length - 1];
  const antar = maha.sub?.find((d) => at >= d.start && at < d.end);
  return { maha, antar };
}

export function computeKundli(input: BirthInput): Kundli {
  const { utc, latitude, longitude } = input;
  const ayanamsa = lahiriAyanamsa(utc);
  const ascLon = norm(tropicalAscendant(utc, latitude, longitude) - ayanamsa);
  const ascSign = Math.floor(ascLon / 30);

  const houses: PlanetId[][] = Array.from({ length: 12 }, () => []);
  const planets = {} as Record<PlanetId, PlanetPlacement>;
  for (const p of PLANETS) {
    const t = tropicalLongitude(p, utc);
    const lon = norm(t.lon - ayanamsa);
    const sign = Math.floor(lon / 30);
    const house = ((sign - ascSign + 12) % 12) + 1;
    const nak = nakshatraOf(lon);
    planets[p] = {
      planet: p, longitude: lon, sign, degreeInSign: lon - sign * 30, house,
      nakshatra: nak.name, pada: nak.pada, retrograde: t.retro, dignity: dignityOf(p, sign),
    };
    houses[house - 1].push(p);
  }

  return {
    input,
    ayanamsa,
    ascendant: { longitude: ascLon, sign: ascSign, degreeInSign: ascLon - ascSign * 30, nakshatra: nakshatraOf(ascLon).name },
    planets,
    houses,
    houseSigns: Array.from({ length: 12 }, (_, i) => (ascSign + i) % 12),
    dashas: vimshottari(planets.Moon.longitude, utc),
  };
}

/** Lord of a house (1–12) for this chart. */
export function houseLord(k: Kundli, house: number): PlanetId {
  return SIGN_LORD[k.houseSigns[house - 1]];
}
