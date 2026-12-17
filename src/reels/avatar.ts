export interface AvatarLook {
  skin: string;
  hair: string;
  hairStyle: 'short' | 'long' | 'bun' | 'none';
  outfit: string;
}

export const DEFAULT_LOOK: AvatarLook = { skin: '#C68A5E', hair: '#2B1B14', hairStyle: 'short', outfit: '#3E63DD' };

export const SKIN_TONES = ['#F2D1B3', '#E0AC86', '#C68A5E', '#9C6644', '#6F4530', '#4A2E22'];
export const HAIR_COLORS = ['#111111', '#2B1B14', '#6B3E26', '#B5651D', '#D9C08B', '#9E9E9E'];
export const OUTFIT_COLORS = ['#3E63DD', '#E5484D', '#30A46C', '#F5A623', '#8E4EC6', '#F76B9B', '#12A594', '#EDEDED'];

export interface Pose {
  /** Walk cycle phase in radians; 0 with walking=false means standing. */
  phase: number;
  walking: boolean;
  /** 0..1 arms raised. */
  armsUp: number;
  /** 0..1 aura glow. */
  glow: number;
  glowColor: string;
  sitting?: boolean;
  facing?: 1 | -1;
}

/** Draws the avatar with feet at (x, y). `s` = scale (1 ≈ 150px tall). */
export function drawAvatar(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, look: AvatarLook, pose: Pose) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * (pose.facing ?? 1), s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const bob = pose.walking ? Math.abs(Math.sin(pose.phase)) * -4 : 0;
  const swing = pose.walking ? Math.sin(pose.phase) * 0.55 : 0;

  if (pose.glow > 0) {
    const g = ctx.createRadialGradient(0, -80, 10, 0, -80, 140);
    g.addColorStop(0, withAlpha(pose.glowColor, 0.55 * pose.glow));
    g.addColorStop(1, withAlpha(pose.glowColor, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -80, 140, 0, Math.PI * 2); ctx.fill();
  }

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2); ctx.fill();

  ctx.translate(0, bob);
  const hipY = pose.sitting ? -22 : -52;
  const legColor = shade(look.outfit, -0.45);

  // legs
  ctx.strokeStyle = legColor; ctx.lineWidth = 11;
  if (pose.sitting) {
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(d * 8, hipY); ctx.lineTo(d * 26, hipY + 8); ctx.lineTo(d * 4, hipY + 18); ctx.stroke();
    }
  } else {
    for (const d of [-1, 1]) {
      const a = swing * d;
      ctx.beginPath(); ctx.moveTo(d * 6, hipY);
      ctx.lineTo(d * 6 + Math.sin(a) * 52, hipY + Math.cos(a) * 52); ctx.stroke();
    }
  }

  // back arm (behind torso)
  const shoulderY = hipY - 52;
  const armLen = 46;
  const armAngle = (d: number) => (pose.armsUp > 0 ? d * (0.25 + pose.armsUp * 2.4) : -swing * d * 0.9);
  const headY = shoulderY - 24;
  if (look.hairStyle === 'long') {
    ctx.fillStyle = look.hair;
    roundRect(ctx, -25, headY - 6, 50, 62, 16); ctx.fill();
  }
  ctx.strokeStyle = look.skin; ctx.lineWidth = 9;
  drawArm(ctx, -14, shoulderY + 6, armAngle(-1), armLen);

  // torso
  ctx.fillStyle = look.outfit;
  roundRect(ctx, -19, shoulderY, 38, hipY - shoulderY + 6, 14); ctx.fill();

  // front arm
  ctx.strokeStyle = look.skin;
  drawArm(ctx, 14, shoulderY + 6, armAngle(1), armLen);

  // neck + head
  ctx.fillStyle = look.skin;
  ctx.fillRect(-5, shoulderY - 10, 10, 12);
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(0, headY, 22, 0, Math.PI * 2); ctx.fill();

  // hair
  ctx.fillStyle = look.hair;
  if (look.hairStyle !== 'none') {
    ctx.beginPath(); ctx.arc(0, headY - 2, 23, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  }
  if (look.hairStyle === 'bun') { ctx.beginPath(); ctx.arc(0, headY - 26, 10, 0, Math.PI * 2); ctx.fill(); }

  // face
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(-7, headY + 2, 2.4, 0, Math.PI * 2); ctx.arc(8, headY + 2, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1, headY + 8, 6, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();

  ctx.restore();
}

function drawArm(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, len: number) {
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(angle) * len, y + Math.cos(angle) * len); ctx.stroke();
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function withAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
