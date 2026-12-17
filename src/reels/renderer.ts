import { PLANET_GLYPH } from '../astro/constants';
import type { Beat, Theme } from '../insights/engine';
import type { Setting } from '../insights/library';
import { drawAvatar, roundRect, shade, withAlpha, type AvatarLook } from './avatar';

export const W = 540;
export const H = 960;
export const BEAT_SECONDS = 3.6;
const GROUND = 735;
const FADE = 0.45;

export interface Reel { theme: Theme; look: AvatarLook; name: string }

export const reelDuration = (r: Reel) => r.theme.beats.length * BEAT_SECONDS;

/** Deterministic pseudo-random for stable star fields. */
function rand(seed: number) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Draw the reel at time `t` seconds. */
export function renderReel(ctx: CanvasRenderingContext2D, reel: Reel, t: number) {
  const beats = reel.theme.beats;
  const idx = clamp(Math.floor(t / BEAT_SECONDS), 0, beats.length - 1);
  const local = t - idx * BEAT_SECONDS;

  drawBeat(ctx, reel, beats[idx], local / BEAT_SECONDS, t);
  // Crossfade into the next beat.
  const fadeStart = BEAT_SECONDS - FADE;
  if (idx < beats.length - 1 && local > fadeStart) {
    ctx.save();
    ctx.globalAlpha = (local - fadeStart) / FADE;
    drawBeat(ctx, reel, beats[idx + 1], 0, t);
    ctx.restore();
  }
  drawChrome(ctx, reel, t);
}

function drawBeat(ctx: CanvasRenderingContext2D, reel: Reel, beat: Beat, p: number, t: number) {
  const { theme, look } = reel;
  const c = theme.color;
  const walkPhase = t * 7;

  switch (beat.scene) {
    case 'origin': {
      sky(ctx, '#05061A', '#1B1F4B');
      stars(ctx, t, 1);
      planetOrb(ctx, theme, W / 2, 300 - ease(p) * 40, 70 + Math.sin(t * 2) * 4, 1);
      ground(ctx, '#0E1030', '#0A0B22');
      const a = ease(clamp(p * 1.6));
      ctx.save(); ctx.globalAlpha = a;
      drawAvatar(ctx, W / 2, GROUND, 1.25, look, { phase: 0, walking: false, armsUp: 0, glow: 0.6 * a, glowColor: c });
      ctx.restore();
      break;
    }
    case 'journey': {
      sky(ctx, shade(c, 0.55), shade(c, 0.85));
      sun(ctx, W * 0.78, 170, 46, '#FFF6D5');
      hillsBack(ctx, shade(c, 0.25), t * 12);
      setting(ctx, theme.setting, W + 160 - ease(p) * 360, theme, look, t);
      ground(ctx, shade(c, -0.15), shade(c, -0.35));
      groundTufts(ctx, shade(c, -0.4), t * 90);
      drawAvatar(ctx, W * 0.32, GROUND, 1.15, look, { phase: walkPhase, walking: true, armsUp: 0, glow: 0, glowColor: c });
      break;
    }
    case 'obstacle': {
      sky(ctx, '#2A2C3A', shade(c, -0.55));
      rain(ctx, t);
      setting(ctx, theme.setting, W - 200, theme, look, t, 0.35);
      ground(ctx, '#2B2B33', '#1B1B22');
      // A wall of the planet's shadow rises in front of the avatar.
      const rise = ease(clamp(p * 1.4));
      const wallH = 260 * rise;
      ctx.fillStyle = withAlpha(shade(c, -0.6), 0.95);
      const bw = 54, bh = wallH / 4;
      for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
        roundRect(ctx, W * 0.54 + col * bw + (row % 2) * 16, GROUND - (row + 1) * bh, bw - 5, Math.max(0, bh - 5), 6);
        ctx.fill();
      }
      const shake = p > 0.4 ? Math.sin(t * 30) * 1.5 : 0;
      drawAvatar(ctx, W * 0.33 + shake, GROUND, 1.15, look, { phase: 0, walking: false, armsUp: 0, glow: 0, glowColor: c, facing: 1 });
      break;
    }
    case 'turn': {
      sky(ctx, shade(c, -0.35), shade(c, 0.35));
      stars(ctx, t, 0.4);
      const descend = ease(clamp(p * 1.3));
      const oy = 160 + descend * 140;
      // Light beam from the planet to the avatar.
      const beam = ctx.createLinearGradient(0, oy, 0, GROUND);
      beam.addColorStop(0, withAlpha(c, 0.55 * descend));
      beam.addColorStop(1, withAlpha(c, 0));
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(W / 2 - 40, oy); ctx.lineTo(W / 2 + 40, oy); ctx.lineTo(W / 2 + 130, GROUND); ctx.lineTo(W / 2 - 130, GROUND); ctx.fill();
      planetOrb(ctx, theme, W / 2, oy, 60, 1);
      ground(ctx, shade(c, -0.3), shade(c, -0.5));
      sparkles(ctx, W / 2, GROUND - 90, t, c, descend);
      drawAvatar(ctx, W / 2, GROUND, 1.25, look, { phase: 0, walking: false, armsUp: descend, glow: descend, glowColor: c });
      break;
    }
    case 'practice': {
      const rise = ease(clamp(p));
      sky(ctx, mix('#2C3E7A', '#FFB37A', rise), mix('#5B5FA8', '#FFE7C2', rise));
      sun(ctx, W * 0.5, 520 - rise * 260, 60, '#FFE3A0');
      hillsBack(ctx, shade(c, -0.2), 0);
      ground(ctx, shade(c, -0.25), shade(c, -0.45));
      const rep = (t * 1.6) % 1;
      drawAvatar(ctx, W / 2, GROUND, 1.2, look, { phase: 0, walking: false, armsUp: 0.5 + 0.5 * Math.sin(rep * Math.PI * 2), glow: 0.4, glowColor: c });
      // Seven days filling in — the point is repetition.
      const days = Math.floor(clamp(p * 1.3) * 7 + 0.001);
      for (let d = 0; d < 7; d++) {
        const x = W / 2 - 3 * 46 + d * 46, y = 150;
        ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fillStyle = d < days ? c : 'rgba(255,255,255,0.25)'; ctx.fill();
        ctx.fillStyle = d < days ? '#111' : 'rgba(255,255,255,0.7)';
        ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('MTWTFSS'[d], x, y + 1);
      }
      break;
    }
    case 'mantra': {
      sky(ctx, shade(c, -0.7), shade(c, -0.35));
      stars(ctx, t, 0.8);
      const ring = 1 + Math.sin(t * 2) * 0.03;
      ctx.strokeStyle = withAlpha(c, 0.5); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, 640, 120 * ring, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, 640, 160 * ring, 0, Math.PI * 2); ctx.stroke();
      drawAvatar(ctx, W / 2, 700, 1, look, { phase: 0, walking: false, armsUp: 0, glow: 0.8, glowColor: c, sitting: true });
      ctx.fillStyle = withAlpha('#ffffff', 0.7);
      ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HOLD THIS QUESTION TODAY', W / 2, 210);
      ctx.fillStyle = '#fff';
      ctx.font = '700 34px Georgia, serif';
      wrapText(ctx, beat.caption, W / 2, 270, W - 90, 44, 'center', 1);
      return; // caption already drawn large
    }
  }
  caption(ctx, beat.caption, p);
}

/* ---------- scene pieces ---------- */

function sky(ctx: CanvasRenderingContext2D, top: string, bottom: string) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function stars(ctx: CanvasRenderingContext2D, t: number, alpha: number) {
  for (let i = 0; i < 90; i++) {
    const x = rand(i) * W, y = rand(i + 99) * 620;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.fillStyle = `rgba(255,255,255,${alpha * (0.3 + 0.7 * tw) * rand(i + 7)})`;
    ctx.fillRect(x, y, 2, 2);
  }
}

function sun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3);
  g.addColorStop(0, withAlpha(color, 0.9)); g.addColorStop(0.35, withAlpha(color, 0.25)); g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function planetOrb(ctx: CanvasRenderingContext2D, theme: Theme, x: number, y: number, r: number, a: number) {
  sun(ctx, x, y, r, theme.color);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = shade(theme.color, -0.6);
  ctx.font = `${Math.round(r * 1.1)}px "Segoe UI Symbol", "Noto Sans Symbols", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(PLANET_GLYPH[theme.planet], x, y + 2);
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(theme.planet.toUpperCase().split('').join(' '), x, y + r + 26);
  ctx.restore();
}

function ground(ctx: CanvasRenderingContext2D, top: string, bottom: string) {
  const g = ctx.createLinearGradient(0, GROUND - 20, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, GROUND - 10);
  ctx.quadraticCurveTo(W / 2, GROUND - 30, W, GROUND - 10);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
}

function hillsBack(ctx: CanvasRenderingContext2D, color: string, scroll: number) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, GROUND);
  for (let x = 0; x <= W; x += 10) ctx.lineTo(x, GROUND - 120 - Math.sin((x + scroll) / 90) * 40 - Math.sin((x + scroll) / 37) * 12);
  ctx.lineTo(W, GROUND); ctx.fill();
}

function groundTufts(ctx: CanvasRenderingContext2D, color: string, scroll: number) {
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 83 - scroll) % (W + 80) + W + 80) % (W + 80) - 40;
    const y = GROUND + 30 + (i % 4) * 45;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 12); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 12); ctx.stroke();
  }
}

function rain(ctx: CanvasRenderingContext2D, t: number) {
  ctx.strokeStyle = 'rgba(200,210,255,0.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = rand(i) * W, y = ((rand(i + 3) * H + t * 600) % H);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 22); ctx.stroke();
  }
}

function sparkles(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, color: string, a: number) {
  for (let i = 0; i < 18; i++) {
    const ang = rand(i) * Math.PI * 2 + t * (0.5 + rand(i + 1));
    const rr = 60 + rand(i + 2) * 90 + Math.sin(t * 3 + i) * 10;
    ctx.fillStyle = withAlpha(shade(color, 0.5), a * (0.5 + 0.5 * Math.sin(t * 5 + i)));
    ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 0.7, 3, 0, Math.PI * 2); ctx.fill();
  }
}

/** The life-area backdrop of a theme, drawn with its base at the ground line. */
function setting(ctx: CanvasRenderingContext2D, s: Setting, x: number, theme: Theme, look: AvatarLook, t: number, alpha = 1) {
  const c = theme.color;
  const y = GROUND - 8;
  ctx.save(); ctx.globalAlpha = alpha;
  const dark = shade(c, -0.55), mid = shade(c, -0.3), light = '#FFF3C4';
  switch (s) {
    case 'field':
      for (let i = 0; i < 9; i++) flower(ctx, x - 140 + i * 34, y + (i % 2) * 6, i % 2 ? '#fff' : light);
      break;
    case 'garden':
      for (let i = 0; i < 5; i++) { tree(ctx, x - 120 + i * 60, y, 0.6 + (i % 2) * 0.2, mid); }
      for (let i = 0; i < 6; i++) { ctx.fillStyle = '#F5C542'; ctx.beginPath(); ctx.arc(x - 100 + i * 40, y - 10 - Math.abs(Math.sin(t * 3 + i)) * 12, 9, 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'hills':
      ctx.fillStyle = mid;
      ctx.beginPath(); ctx.moveTo(x - 220, y); ctx.lineTo(x - 90, y - 210); ctx.lineTo(x + 20, y); ctx.fill();
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x + 60, y - 280); ctx.lineTo(x + 200, y); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + 60, y - 280); ctx.lineTo(x + 38, y - 228); ctx.lineTo(x + 84, y - 228); ctx.fill();
      break;
    case 'house':
      ctx.fillStyle = dark; ctx.fillRect(x - 90, y - 140, 180, 140);
      ctx.fillStyle = mid; ctx.beginPath(); ctx.moveTo(x - 110, y - 140); ctx.lineTo(x, y - 230); ctx.lineTo(x + 110, y - 140); ctx.fill();
      ctx.fillStyle = light; ctx.fillRect(x - 60, y - 110, 40, 40); ctx.fillRect(x + 20, y - 110, 40, 40);
      ctx.fillStyle = shade(c, -0.75); ctx.fillRect(x - 20, y - 60, 40, 60);
      break;
    case 'stage': {
      ctx.fillStyle = dark; ctx.fillRect(x - 150, y - 40, 300, 40);
      ctx.fillStyle = '#8B1E2D'; ctx.fillRect(x - 160, y - 320, 50, 280); ctx.fillRect(x + 110, y - 320, 50, 280);
      const g = ctx.createLinearGradient(x, y - 340, x, y - 40);
      g.addColorStop(0, withAlpha(light, 0.7)); g.addColorStop(1, withAlpha(light, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 10, y - 340); ctx.lineTo(x + 10, y - 340); ctx.lineTo(x + 80, y - 40); ctx.lineTo(x - 80, y - 40); ctx.fill();
      break;
    }
    case 'track':
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y + 20, 160 + i * 24, 26 + i * 8, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = dark; ctx.fillRect(x + 120, y - 120, 8, 120); ctx.fillStyle = light; ctx.fillRect(x + 128, y - 120, 50, 30);
      break;
    case 'bench':
      ctx.fillStyle = dark; ctx.fillRect(x - 80, y - 50, 160, 12); ctx.fillRect(x - 70, y - 38, 10, 38); ctx.fillRect(x + 60, y - 38, 10, 38);
      ctx.fillRect(x - 80, y - 90, 160, 10);
      drawAvatar(ctx, x + 20, y + 8, 1, { ...look, outfit: shade(c, 0.1), hairStyle: look.hairStyle === 'long' ? 'short' : 'long' },
        { phase: 0, walking: false, armsUp: 0, glow: 0, glowColor: c, sitting: true, facing: -1 });
      break;
    case 'cave':
      ctx.fillStyle = shade(c, -0.45);
      ctx.beginPath(); ctx.moveTo(x - 200, y); ctx.quadraticCurveTo(x, y - 420, x + 200, y); ctx.fill();
      ctx.fillStyle = '#07070C';
      ctx.beginPath(); ctx.moveTo(x - 80, y); ctx.quadraticCurveTo(x, y - 240, x + 80, y); ctx.fill();
      ctx.fillStyle = withAlpha(c, 0.6 + 0.3 * Math.sin(t * 3)); ctx.beginPath(); ctx.arc(x, y - 50, 8, 0, Math.PI * 2); ctx.fill();
      break;
    case 'temple':
      ctx.fillStyle = mid;
      for (let i = 0; i < 3; i++) ctx.fillRect(x - 120 + i * 15, y - 20 - i * 20, 240 - i * 30, 20);
      ctx.fillStyle = dark; ctx.fillRect(x - 70, y - 180, 140, 120);
      ctx.beginPath(); ctx.moveTo(x - 80, y - 180); ctx.quadraticCurveTo(x - 60, y - 300, x, y - 340); ctx.quadraticCurveTo(x + 60, y - 300, x + 80, y - 180); ctx.fill();
      ctx.fillStyle = '#F5A623'; ctx.beginPath(); ctx.moveTo(x, y - 380); ctx.lineTo(x + 30, y - 368); ctx.lineTo(x, y - 356); ctx.fill();
      ctx.fillRect(x - 2, y - 380, 3, 40);
      ctx.fillStyle = light; ctx.beginPath(); ctx.arc(x, y - 110, 20, Math.PI, 0); ctx.fillRect(x - 20, y - 110, 40, 50); ctx.fill();
      break;
    case 'city':
      for (let i = 0; i < 7; i++) {
        const bw = 52, bh = 140 + rand(i + 4) * 220, bx = x - 200 + i * 58;
        ctx.fillStyle = i % 2 ? dark : mid; ctx.fillRect(bx, y - bh, bw, bh);
        ctx.fillStyle = light;
        for (let r = 0; r < bh / 28 - 1; r++) for (let q = 0; q < 3; q++) if (rand(i * 31 + r * 7 + q) > 0.45) ctx.fillRect(bx + 8 + q * 14, y - bh + 14 + r * 28, 8, 12);
      }
      break;
    case 'crowd':
      for (let i = 0; i < 9; i++) {
        const px = x - 200 + i * 48 + (i % 2) * 10, py = y - (i % 3) * 6;
        ctx.fillStyle = [mid, dark, shade(c, 0.2)][i % 3];
        ctx.beginPath(); ctx.arc(px, py - 70, 14, 0, Math.PI * 2); ctx.fill();
        roundRect(ctx, px - 16, py - 54, 32, 54, 12); ctx.fill();
      }
      break;
    case 'ocean': {
      ctx.fillStyle = shade(c, -0.5); ctx.fillRect(x - 400, y - 70, 800, 80);
      ctx.strokeStyle = withAlpha('#ffffff', 0.4); ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let k = -400; k <= 400; k += 10) ctx.lineTo(x + k, y - 60 + i * 16 + Math.sin(k / 30 + t * 2 + i) * 3); ctx.stroke(); }
      ctx.fillStyle = withAlpha(light, 0.9); ctx.beginPath(); ctx.arc(x, y - 260, 34, 0, Math.PI * 2); ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function flower(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = '#2F6B3A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.stroke();
  ctx.fillStyle = color; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 7, y - 34 + Math.sin(a) * 7, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#F5A623'; ctx.beginPath(); ctx.arc(x, y - 34, 4, 0, Math.PI * 2); ctx.fill();
}

function tree(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.fillStyle = '#5A3A22'; ctx.fillRect(x - 6 * s, y - 70 * s, 12 * s, 70 * s);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y - 100 * s, 46 * s, 0, Math.PI * 2); ctx.fill();
}

/* ---------- text + chrome ---------- */

function caption(ctx: CanvasRenderingContext2D, text: string, p: number) {
  const words = text.split(' ');
  const shown = Math.max(1, Math.ceil(clamp(p * 2.2) * words.length));
  ctx.save();
  ctx.font = '700 27px system-ui, -apple-system, "Segoe UI", sans-serif';
  const lines = layout(ctx, text, W - 90);
  const boxH = lines.length * 36 + 36;
  const y = 800;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  roundRect(ctx, 28, y - 18, W - 56, boxH, 18); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  let count = 0;
  lines.forEach((line, i) => {
    const ws = line.split(' ');
    const visible = ws.slice(0, Math.max(0, shown - count)).join(' ');
    count += ws.length;
    ctx.fillText(visible, 45, y + i * 36);
  });
  ctx.restore();
}

function layout(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = []; let line = '';
  for (const w of text.split(' ')) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, align: CanvasTextAlign, a: number) {
  ctx.save(); ctx.globalAlpha *= a; ctx.textAlign = align; ctx.textBaseline = 'top';
  layout(ctx, text, maxW).forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  ctx.restore();
}

function drawChrome(ctx: CanvasRenderingContext2D, reel: Reel, t: number) {
  const scrim = ctx.createLinearGradient(0, 0, 0, 150);
  scrim.addColorStop(0, 'rgba(0,0,0,0.45)'); scrim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = scrim; ctx.fillRect(0, 0, W, 150);
  const n = reel.theme.beats.length;
  const gap = 6, bw = (W - 40 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const f = clamp((t - i * BEAT_SECONDS) / BEAT_SECONDS);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; roundRect(ctx, 20 + i * (bw + gap), 22, bw, 4, 2); ctx.fill();
    ctx.fillStyle = '#fff'; roundRect(ctx, 20 + i * (bw + gap), 22, bw * f, 4, 2); ctx.fill();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8;
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(reel.theme.title, 22, 44);
  ctx.font = '500 16px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(reel.theme.subtitle, 22, 78);
  ctx.restore();
}

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}
