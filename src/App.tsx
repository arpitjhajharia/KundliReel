import { useMemo, useState } from 'react';
import { computeKundli } from './astro/kundli';
import { localToUtc } from './astro/time';
import { ChartView } from './components/ChartView';
import { Onboarding } from './components/Onboarding';
import { ReelFeed } from './components/ReelPlayer';
import { Today } from './components/Today';
import { generateThemes } from './insights/engine';
import { usePersistent, type Profile } from './store';

type Tab = 'reels' | 'today' | 'chart' | 'me';

export default function App() {
  const [profile, setProfile] = usePersistent<Profile | null>('kr.profile', null);
  const [checkins, setCheckins] = usePersistent<Record<string, string[]>>('kr.checkins', {});
  const [tab, setTab] = useState<Tab>('reels');
  const [editing, setEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const kundli = useMemo(() => profile && computeKundli({
    utc: localToUtc(profile.date, profile.time, profile.place.tz),
    latitude: profile.place.lat, longitude: profile.place.lon,
  }), [profile]);
  const themes = useMemo(() => (kundli && profile ? generateThemes(kundli, profile.name).slice(0, profile.ideaCount) : []), [kundli, profile]);

  if (!profile || !kundli || editing) {
    return <Onboarding initial={profile ?? undefined} onCancel={profile ? () => setEditing(false) : undefined}
      onDone={(p) => { setProfile(p); setEditing(false); setTab('reels'); }} />;
  }

  return (
    <div className="app">
      <main className={`main ${tab === 'reels' ? 'full' : ''}`}>
        {tab === 'reels' && <ReelFeed themes={themes} look={profile.look} name={profile.name} />}
        {tab === 'today' && <Today themes={themes} name={profile.name} look={profile.look} checkins={checkins} setCheckins={setCheckins} onWatch={() => setTab('reels')} />}
        {tab === 'chart' && <ChartView k={kundli} profile={profile} />}
        {tab === 'me' && (
          <div className="page">
            <h1>{profile.name}</h1>
            <p className="muted">{profile.date} · {profile.time} · {profile.place.name}</p>
            <div className="field">
              <span className="label">Ideas to hold: <b>{profile.ideaCount}</b></span>
              <input type="range" min={1} max={5} value={profile.ideaCount} onChange={(e) => setProfile({ ...profile, ideaCount: Number(e.target.value) })} />
            </div>
            <div className="actions">
              <button className="ghost" onClick={() => setEditing(true)}>Edit birth details & avatar</button>
              <button className="ghost danger" onClick={() => { if (confirmReset) { setProfile(null); setCheckins({}); setConfirmReset(false); } else setConfirmReset(true); }}>
                {confirmReset ? 'Tap again to erase everything' : 'Start over'}
              </button>
            </div>
            <p className="disclaimer">Everything stays on this device. Charts use sidereal positions (Lahiri), whole-sign houses, mean nodes and Vimshottari dasha.</p>
          </div>
        )}
      </main>
      <nav className="tabs">
        {([['reels', '▶', 'Reels'], ['today', '☀', 'Today'], ['chart', '◇', 'Chart'], ['me', '◉', 'Me']] as const).map(([id, icon, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><span>{icon}</span>{label}</button>
        ))}
      </nav>
    </div>
  );
}
