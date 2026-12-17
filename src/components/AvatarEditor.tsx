import { useEffect, useRef } from 'react';
import { HAIR_COLORS, OUTFIT_COLORS, SKIN_TONES, drawAvatar, type AvatarLook } from '../reels/avatar';

export function AvatarPreview({ look, size = 160 }: { look: AvatarLook; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!; const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr; canvas.height = size * 1.2 * dpr;
    const ctx = canvas.getContext('2d')!;
    let raf = 0; const t0 = performance.now();
    const draw = () => {
      const t = (performance.now() - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size * 1.2);
      drawAvatar(ctx, size / 2, size * 1.12, size / 170, look, {
        phase: t * 6, walking: true, armsUp: 0, glow: 0.5, glowColor: look.outfit,
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [look, size]);
  return <canvas ref={ref} style={{ width: size, height: size * 1.2 }} />;
}

function Swatches({ colors, value, onPick, label }: { colors: string[]; value: string; onPick: (c: string) => void; label: string }) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="swatches">
        {colors.map((c) => (
          <button key={c} type="button" aria-label={`${label} ${c}`} className={`swatch ${c === value ? 'on' : ''}`}
            style={{ background: c }} onClick={() => onPick(c)} />
        ))}
      </div>
    </div>
  );
}

export function AvatarEditor({ look, onChange }: { look: AvatarLook; onChange: (l: AvatarLook) => void }) {
  const set = (patch: Partial<AvatarLook>) => onChange({ ...look, ...patch });
  return (
    <div className="avatar-editor">
      <div className="avatar-stage"><AvatarPreview look={look} /></div>
      <div>
        <Swatches label="Skin" colors={SKIN_TONES} value={look.skin} onPick={(skin) => set({ skin })} />
        <Swatches label="Hair" colors={HAIR_COLORS} value={look.hair} onPick={(hair) => set({ hair })} />
        <div className="field">
          <span className="label">Hair style</span>
          <div className="chips">
            {(['short', 'long', 'bun', 'none'] as const).map((s) => (
              <button key={s} type="button" className={`chip ${look.hairStyle === s ? 'on' : ''}`} onClick={() => set({ hairStyle: s })}>{s}</button>
            ))}
          </div>
        </div>
        <Swatches label="Outfit" colors={OUTFIT_COLORS} value={look.outfit} onPick={(outfit) => set({ outfit })} />
      </div>
    </div>
  );
}
