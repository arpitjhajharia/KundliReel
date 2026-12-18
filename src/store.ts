import { useEffect, useState } from 'react';
import type { AvatarLook } from './reels/avatar';

export interface Place { name: string; lat: number; lon: number; tz: string | number }

export interface Profile {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  place: Place;
  look: AvatarLook;
  ideaCount: number; // 1–5
}

export function usePersistent<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } }, [key, value]);
  return [value, setValue] as const;
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Consecutive days (ending today or yesterday) with at least one check-in. */
export function streak(checkins: Record<string, string[]>, today = new Date()) {
  let n = 0;
  const d = new Date(today);
  if (!checkins[dayKey(d)]?.length) d.setDate(d.getDate() - 1);
  while (checkins[dayKey(d)]?.length) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
