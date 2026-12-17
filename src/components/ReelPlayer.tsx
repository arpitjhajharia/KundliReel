import { useEffect, useRef, useState } from 'react';
import type { Theme } from '../insights/engine';
import type { AvatarLook } from '../reels/avatar';
import { canRecord, recordReel, startAmbient } from '../reels/media';
import { H, W, reelDuration, renderReel, type Reel } from '../reels/renderer';

interface Props {
  theme: Theme; look: AvatarLook; name: string; index: number; total: number;
  active: boolean; sound: boolean; onToggleSound: () => void;
}

export function ReelPlayer({ theme, look, name, index, total, active, sound, onToggleSound }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [recording, setRecording] = useState<number | null>(null);
  const clock = useRef({ t: 0 });
  const reel: Reel = { theme, look, name };

  // Draw loop
  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const total = reelDuration(reel);
    let raf = 0; let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      if (active && !paused && !sheet) clock.current.t = (clock.current.t + dt) % total;
      renderReel(ctx, reel, clock.current.t);
      raf = requestAnimationFrame(loop);
    };
    if (!active) clock.current.t = 0.9; // a nice still frame while off-screen
    renderReel(ctx, reel, clock.current.t);
    if (active) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, look, active, paused, sheet]);

  // Ambient sound while this reel is on screen
  useEffect(() => {
    if (!active || !sound || paused) return;
    const ac = new AudioContext();
    const stop = startAmbient(ac, theme.planet);
    return () => { stop(); setTimeout(() => ac.close(), 600); };
  }, [active, sound, paused, theme.planet]);

  const download = async () => {
    setRecording(0);
    try {
      const blob = await recordReel(reel, setRecording);
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `kundlireel-${theme.id}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } finally { setRecording(null); }
  };

  return (
    <section className="reel" style={{ ['--accent' as string]: theme.color }}>
      <canvas ref={canvasRef} className="reel-canvas" onClick={() => setPaused((p) => !p)} />
      {paused && <div className="paused" onClick={() => setPaused(false)}>▶</div>}
      <div className="reel-side">
        <button onClick={onToggleSound} aria-label="Toggle sound">{sound ? '🔊' : '🔇'}</button>
        <button onClick={() => setSheet(true)} aria-label="Read insight">📖</button>
        {canRecord() && (
          <button onClick={download} disabled={recording !== null} aria-label="Save video">
            {recording === null ? '⬇' : `${Math.round(recording * 100)}%`}
          </button>
        )}
        <span className="reel-count">{index + 1}/{total}</span>
      </div>
      {sheet && (
        <div className="sheet-backdrop" onClick={() => setSheet(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <h2>{theme.title}</h2>
            <p className="muted small">{theme.subtitle}</p>
            <p>{theme.insight}</p>
            <h3>Daily question</h3>
            <p className="question">{theme.question}</p>
            <h3>Micro-action</h3>
            <p>{theme.action}</p>
            <p className="basis">Chart basis: {theme.basis}</p>
            <button className="primary" onClick={() => setSheet(false)}>Back to reel</button>
          </div>
        </div>
      )}
    </section>
  );
}

export function ReelFeed({ themes, look, name }: { themes: Theme[]; look: AvatarLook; name: string }) {
  const [active, setActive] = useState(0);
  const [sound, setSound] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const feed = feedRef.current!;
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
    }, { root: feed, threshold: 0.6 });
    feed.querySelectorAll('[data-index]').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [themes]);

  return (
    <div className="feed" ref={feedRef}>
      {themes.map((t, i) => (
        <div key={t.id} data-index={i} className="feed-item">
          <ReelPlayer theme={t} look={look} name={name} index={i} total={themes.length}
            active={i === active} sound={sound} onToggleSound={() => setSound((s) => !s)} />
        </div>
      ))}
    </div>
  );
}
