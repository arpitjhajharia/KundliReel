import type { PlanetId } from '../astro/constants';
import { H, W, reelDuration, renderReel, type Reel } from './renderer';

/** Root note (Hz) per planet for the ambient pad. */
const ROOT: Record<PlanetId, number> = {
  Sun: 130.81, Moon: 146.83, Mars: 110.0, Mercury: 164.81, Jupiter: 123.47,
  Venus: 174.61, Saturn: 98.0, Rahu: 103.83, Ketu: 116.54,
};

/** A soft drone: root + fifth + octave through a lowpass, with a slow swell. */
export function startAmbient(ac: AudioContext, planet: PlanetId, dest: AudioNode = ac.destination) {
  const master = ac.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.18, ac.currentTime + 1.5);
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 900;
  filter.connect(master); master.connect(dest);
  const root = ROOT[planet];
  const oscs = [1, 1.5, 2, 1.003].map((ratio, i) => {
    const o = ac.createOscillator();
    o.type = i === 2 ? 'triangle' : 'sine';
    o.frequency.value = root * ratio;
    const g = ac.createGain(); g.gain.value = i === 2 ? 0.25 : 0.5;
    o.connect(g); g.connect(filter); o.start();
    return o;
  });
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.15;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 300;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
  return () => {
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(master.gain.value, ac.currentTime);
    master.gain.linearRampToValueAtTime(0, ac.currentTime + 0.4);
    setTimeout(() => { [...oscs, lfo].forEach((o) => o.stop()); master.disconnect(); }, 500);
  };
}

export function canRecord() {
  // Embedded (e.g. sandboxed) pages can't start downloads.
  if (window.self !== window.top) return false;
  return typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function';
}

function pickMime() {
  for (const m of ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

/** Render the reel in real time into a video file (720×1280) with its soundtrack. */
export async function recordReel(reel: Reel, onProgress: (f: number) => void): Promise<Blob> {
  const scale = 720 / W;
  const canvas = document.createElement('canvas');
  canvas.width = W * scale; canvas.height = H * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  const ac = new AudioContext();
  const dest = ac.createMediaStreamDestination();
  const stopAudio = startAmbient(ac, reel.theme.planet, dest);
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mimeType = pickMime();
  const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<Blob>((resolve) => { rec.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' })); });

  const total = reelDuration(reel);
  renderReel(ctx, reel, 0);
  rec.start(250);
  const t0 = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      renderReel(ctx, reel, Math.min(t, total));
      onProgress(Math.min(1, t / total));
      if (t < total + 0.3) requestAnimationFrame(tick); else resolve();
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  stopAudio();
  setTimeout(() => ac.close(), 600);
  return done;
}
