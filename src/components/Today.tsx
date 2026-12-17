import type { Theme } from '../insights/engine';
import { dayKey, streak } from '../store';
import { AvatarPreview } from './AvatarEditor';
import type { AvatarLook } from '../reels/avatar';

interface Props {
  themes: Theme[]; name: string; look: AvatarLook;
  checkins: Record<string, string[]>; setCheckins: (c: Record<string, string[]>) => void;
  onWatch: () => void;
}

const dayOfYear = (d: Date) => Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 864e5);

export function Today({ themes, name, look, checkins, setCheckins, onWatch }: Props) {
  const now = new Date();
  const focus = themes[dayOfYear(now) % themes.length];
  const key = dayKey(now);
  const done = checkins[key] ?? [];
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setCheckins({ ...checkins, [key]: next });
  };
  const s = streak(checkins, now);
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page">
      <header className="today-head">
        <div>
          <p className="muted">{greeting}, {name.split(' ')[0]}</p>
          <h1>Today’s focus</h1>
        </div>
        <div className="streak" title="Days in a row you held at least one idea">🔥 {s}</div>
      </header>

      <article className="focus-card" style={{ ['--accent' as string]: focus.color }}>
        <div className="focus-top">
          <AvatarPreview look={look} size={90} />
          <div>
            <p className="eyebrow">{focus.title}</p>
            <p className="muted small">{focus.subtitle}</p>
          </div>
        </div>
        <p className="question big">{focus.question}</p>
        <p><b>Try:</b> {focus.action}</p>
        <div className="actions">
          <button className="ghost" onClick={onWatch}>Watch the reel</button>
          <button className={done.includes(focus.id) ? 'primary done' : 'primary'} onClick={() => toggle(focus.id)}>
            {done.includes(focus.id) ? '✓ Held today' : 'I held this today'}
          </button>
        </div>
      </article>

      <h2 className="section">Your {themes.length === 1 ? 'idea' : `${themes.length} ideas`}</h2>
      <ul className="idea-list">
        {themes.map((t) => (
          <li key={t.id} style={{ ['--accent' as string]: t.color }}>
            <button className={`check ${done.includes(t.id) ? 'on' : ''}`} onClick={() => toggle(t.id)} aria-label={`Mark ${t.title} held today`}>
              {done.includes(t.id) ? '✓' : ''}
            </button>
            <div>
              <p className="idea-title">{t.title}</p>
              <p className="muted small">{t.question}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="disclaimer">KundliReel is for reflection, not prediction. Use what resonates; leave what doesn’t.</p>
    </div>
  );
}
