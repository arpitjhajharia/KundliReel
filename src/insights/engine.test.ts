import { describe, expect, it } from 'vitest';
import { computeKundli } from '../astro/kundli';
import { generateThemes } from './engine';

describe('generateThemes', () => {
  it('produces ranked, complete themes for many births', () => {
    for (let i = 0; i < 40; i++) {
      const utc = new Date(Date.UTC(1960 + i, (i * 5) % 12, 1 + (i % 27), (i * 7) % 24));
      const k = computeKundli({ utc, latitude: 10 + i, longitude: 70 + i });
      const themes = generateThemes(k, 'Asha Rao', new Date('2026-12-17'));
      expect(themes.length).toBeGreaterThanOrEqual(5);
      expect(themes[0].kind).toBe('chapter');
      expect(new Set(themes.slice(0, 5).map((t) => t.id)).size).toBe(5);
      for (const t of themes) {
        expect(t.beats).toHaveLength(6);
        for (const b of t.beats) {
          expect(b.caption).not.toMatch(/undefined|NaN/);
          expect(b.caption.length).toBeLessThan(140);
        }
        expect(t.insight).not.toMatch(/undefined|NaN/);
      }
    }
  });
});
