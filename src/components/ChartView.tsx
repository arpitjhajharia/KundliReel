import { PLANETS, PLANET_SHORT, RASHI, SIGNS } from '../astro/constants';
import { currentDasha, type Kundli } from '../astro/kundli';
import type { Profile } from '../store';

/** Label anchor of each house in a 400×400 North Indian chart (house 1 at top centre, counter-clockwise). */
const HOUSE_POS: [number, number][] = [
  [200, 110], [100, 50], [45, 100], [110, 200], [45, 300], [100, 355],
  [200, 290], [300, 355], [355, 300], [290, 200], [355, 100], [300, 50],
];

function NorthIndianChart({ k }: { k: Kundli }) {
  return (
    <svg viewBox="0 0 400 400" className="chart-svg" role="img" aria-label="North Indian birth chart">
      <rect x="2" y="2" width="396" height="396" fill="none" />
      <path d="M2 2 L398 398 M398 2 L2 398 M200 2 L398 200 L200 398 L2 200 Z" fill="none" />
      {HOUSE_POS.map(([x, y], i) => {
        const ps = k.houses[i];
        return (
          <g key={i}>
            <text x={x} y={y - (ps.length > 2 ? 22 : 14)} className="sign-num">{k.houseSigns[i] + 1}</text>
            {i === 0 && <text x={x} y={y + 30} className="asc">Asc</text>}
            {ps.map((p, j) => (
              <text key={p} x={x + ((j % 2) * 2 - 1) * (ps.length > 1 ? 16 : 0)} y={y + 4 + Math.floor(j / 2) * 17}
                className={`planet ${k.planets[p].dignity}`}>
                {PLANET_SHORT[p]}{k.planets[p].retrograde && p !== 'Rahu' && p !== 'Ketu' ? 'ᴿ' : ''}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const fmtDeg = (d: number) => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;

export function ChartView({ k, profile }: { k: Kundli; profile: Profile }) {
  const { maha, antar } = currentDasha(k);
  const now = Date.now();
  return (
    <div className="page">
      <h1>Your kundli</h1>
      <p className="muted small">{profile.date} · {profile.time} · {profile.place.name} · Lahiri ayanamsa {fmtDeg(k.ayanamsa)}</p>
      <NorthIndianChart k={k} />
      <p className="legend"><span className="exalted">exalted</span> <span className="own">own sign</span> <span className="debilitated">debilitated</span> · ᴿ retrograde · numbers are signs (1 = Aries)</p>

      <h2 className="section">Placements</h2>
      <table className="placements">
        <thead><tr><th>Graha</th><th>Sign</th><th>Deg</th><th>House</th><th>Nakshatra</th></tr></thead>
        <tbody>
          <tr><td>Lagna</td><td>{SIGNS[k.ascendant.sign]}</td><td>{fmtDeg(k.ascendant.degreeInSign)}</td><td>1</td><td>{k.ascendant.nakshatra}</td></tr>
          {PLANETS.map((p) => {
            const pl = k.planets[p];
            return (
              <tr key={p}>
                <td className={pl.dignity}>{p}{pl.retrograde && p !== 'Rahu' && p !== 'Ketu' ? ' ᴿ' : ''}</td>
                <td title={RASHI[pl.sign]}>{SIGNS[pl.sign]}</td><td>{fmtDeg(pl.degreeInSign)}</td><td>{pl.house}</td><td>{pl.nakshatra} {pl.pada}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2 className="section">Life chapters (Vimshottari)</h2>
      <p className="muted small">Now: {maha.lord} mahadasha{antar ? ` · ${antar.lord} antardasha until ${antar.end.toLocaleDateString()}` : ''}</p>
      <ol className="dashas">
        {k.dashas.map((d) => {
          const current = d === maha; const past = d.end.getTime() < now;
          return (
            <li key={d.lord + d.start.toISOString()} className={current ? 'current' : past ? 'past' : ''}>
              <span>{d.lord}</span><span>{d.start.getFullYear()} – {d.end.getFullYear()}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
