import { useMemo, useState } from 'react';
import { CITIES } from '../data/cities';
import { DEFAULT_LOOK } from '../reels/avatar';
import type { Place, Profile } from '../store';
import { AvatarEditor } from './AvatarEditor';

export function Onboarding({ initial, onDone, onCancel }: { initial?: Profile; onDone: (p: Profile) => void; onCancel?: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [time, setTime] = useState(initial?.time ?? '');
  const [query, setQuery] = useState(initial?.place.name ?? '');
  const [place, setPlace] = useState<Place | null>(initial?.place ?? null);
  const [custom, setCustom] = useState(false);
  const [lat, setLat] = useState(''); const [lon, setLon] = useState(''); const [offset, setOffset] = useState('5.5');
  const [look, setLook] = useState(initial?.look ?? DEFAULT_LOOK);
  const [ideaCount, setIdeaCount] = useState(initial?.ideaCount ?? 3);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || place?.name === query) return [];
    return CITIES.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 6);
  }, [query, place]);

  const customPlace: Place | null = custom && lat && lon && offset !== ''
    ? { name: `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)} (UTC${Number(offset) >= 0 ? '+' : ''}${offset})`, lat: Number(lat), lon: Number(lon), tz: Number(offset) }
    : null;
  const finalPlace = custom ? customPlace : place;
  const birthOk = name.trim() && date && time && finalPlace;

  return (
    <div className="onboarding">
      <div className="brand">Kundli<span>Reel</span></div>
      {step === 0 && (
        <form className="card" onSubmit={(e) => { e.preventDefault(); if (birthOk) setStep(1); }}>
          <h1>Your sky, as a story.</h1>
          <p className="muted">We cast your Vedic birth chart and turn it into a few ideas worth holding in mind every day, told as short animated reels about you.</p>
          <label className="field"><span className="label">Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Asha" autoFocus /></label>
          <div className="row">
            <label className="field"><span className="label">Birth date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} max="2026-12-31" /></label>
            <label className="field"><span className="label">Birth time</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          </div>
          {!custom ? (
            <label className="field place"><span className="label">Birth place</span>
              <input value={query} onChange={(e) => { setQuery(e.target.value); setPlace(null); }} placeholder="Start typing a city…" />
              {matches.length > 0 && (
                <ul className="suggest">
                  {matches.map((c) => (
                    <li key={c.name}><button type="button" onClick={() => { setPlace(c); setQuery(c.name); }}>{c.name}</button></li>
                  ))}
                </ul>
              )}
            </label>
          ) : (
            <div className="row three">
              <label className="field"><span className="label">Latitude</span><input inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="28.61" /></label>
              <label className="field"><span className="label">Longitude (E+)</span><input inputMode="decimal" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="77.21" /></label>
              <label className="field"><span className="label">UTC offset</span><input inputMode="decimal" value={offset} onChange={(e) => setOffset(e.target.value)} placeholder="5.5" /></label>
            </div>
          )}
          <button type="button" className="link" onClick={() => setCustom(!custom)}>
            {custom ? 'Pick from the city list instead' : 'City not listed? Enter coordinates'}
          </button>
          <p className="hint">Birth time matters: the rising sign changes about every two hours.</p>
          <div className="actions">
            {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
            <button className="primary" disabled={!birthOk}>Next: your avatar</button>
          </div>
        </form>
      )}
      {step === 1 && (
        <div className="card">
          <h1>Who stars in your reels?</h1>
          <p className="muted">This little person lives out your chart in every reel.</p>
          <AvatarEditor look={look} onChange={setLook} />
          <div className="field">
            <span className="label">How many life ideas do you want to hold? <b>{ideaCount}</b></span>
            <input type="range" min={1} max={5} value={ideaCount} onChange={(e) => setIdeaCount(Number(e.target.value))} />
            <span className="hint">Fewer ideas are easier to live with. You can change this later.</span>
          </div>
          <div className="actions">
            <button className="ghost" onClick={() => setStep(0)}>Back</button>
            <button className="primary" onClick={() => onDone({ name: name.trim(), date, time, place: finalPlace!, look, ideaCount })}>Cast my chart</button>
          </div>
        </div>
      )}
    </div>
  );
}
