import { SIGNS, SIGN_LORD, type PlanetId } from '../astro/constants';
import { currentDasha, houseLord, type Kundli } from '../astro/kundli';
import { HOUSE_LORE, PLANET_LORE, SIGN_STYLE, ordinal, type Setting } from './library';

export type SceneKind = 'origin' | 'journey' | 'obstacle' | 'turn' | 'practice' | 'mantra';

export interface Beat { scene: SceneKind; caption: string }

export interface Theme {
  id: string;
  kind: 'chapter' | 'self' | 'mind' | 'gift' | 'edge' | 'focus' | 'axis' | 'purpose' | 'discipline' | 'love';
  title: string;
  subtitle: string;
  planet: PlanetId;
  house: number;
  setting: Setting;
  color: string;
  insight: string;
  question: string;
  action: string;
  /** Why this theme was chosen, in chart terms. */
  basis: string;
  beats: Beat[];
  score: number;
}

const year = (d: Date) => d.getFullYear();

function beats(name: string, hook: string, journey: string, obstacle: string, turn: string, action: string, question: string): Beat[] {
  return [
    { scene: 'origin', caption: hook },
    { scene: 'journey', caption: journey },
    { scene: 'obstacle', caption: obstacle },
    { scene: 'turn', caption: turn },
    { scene: 'practice', caption: `Today, ${name}: ${action.charAt(0).toLowerCase()}${action.slice(1)}` },
    { scene: 'mantra', caption: question },
  ];
}

export function generateThemes(k: Kundli, name: string, now = new Date()): Theme[] {
  const P = k.planets;
  const themes: Theme[] = [];
  const first = name.trim().split(/\s+/)[0] || 'You';

  const make = (t: Omit<Theme, 'id' | 'setting' | 'color' | 'beats'> & { hook: string; journey: string; obstacle: string; turn: string }): void => {
    const { hook, journey, obstacle, turn, ...rest } = t;
    themes.push({
      ...rest,
      id: `${t.kind}-${t.planet}-${t.house}`,
      setting: HOUSE_LORE[t.house - 1].setting,
      color: PLANET_LORE[t.planet].color,
      beats: beats(first, hook, journey, obstacle, turn, t.action, t.question),
    });
  };

  // 1. Current life chapter (Vimshottari mahadasha + antardasha)
  const { maha, antar } = currentDasha(k, now);
  {
    const p = maha.lord; const L = PLANET_LORE[p]; const h = P[p].house; const H = HOUSE_LORE[h - 1];
    const sub = antar && antar.lord !== p ? ` Right now ${antar.lord} colours it too, until ${year(antar.end)}.` : '';
    make({
      kind: 'chapter', planet: p, house: h, score: 100,
      title: `Your ${p} chapter`,
      subtitle: `${year(maha.start)} – ${year(maha.end)} · ${L.archetype}`,
      insight: `${L.chapter} ${p} sits in your ${ordinal(h)} house, so this chapter plays out through ${H.area}.${sub}`,
      question: L.question, action: L.action,
      basis: `Vimshottari mahadasha of ${p} (${year(maha.start)}–${year(maha.end)})${antar ? `, antardasha of ${antar.lord}` : ''}; ${p} in house ${h}.`,
      hook: `${first}, since ${year(maha.start)} you’ve been living your ${p} chapter.`,
      journey: `It plays out through your ${H.short}: ${H.scene}.`,
      obstacle: `The test of this chapter: ${L.obstacle}.`,
      turn: L.chapter,
    });
  }

  // 2. Self — ascendant and where its lord lives
  {
    const sign = k.ascendant.sign; const lord = SIGN_LORD[sign]; const lh = P[lord].house; const H = HOUSE_LORE[lh - 1];
    make({
      kind: 'self', planet: lord, house: lh, score: 80,
      title: `${SIGNS[sign]} rising`,
      subtitle: 'How you meet the world',
      insight: `You meet life in a ${SIGN_STYLE[sign]} way. Your chart ruler ${lord} lives in your ${ordinal(lh)} house, so your sense of self keeps being pulled toward ${H.area}. That is where you find out who you are.`,
      question: `Where did I act like my real self today, and where did I perform?`,
      action: `Spend 15 minutes on your ${H.short} today, on purpose.`,
      basis: `Lagna in ${SIGNS[sign]}; lagna lord ${lord} in house ${lh}.`,
      hook: `${first}, you were born with ${SIGNS[sign]} rising.`,
      journey: `Your ruler ${lord} keeps pulling you toward your ${H.short}.`,
      obstacle: `When you forget that, you feel like a stranger in your own life.`,
      turn: `You meet life in a ${SIGN_STYLE[sign]} way. Trust that.`,
    });
  }

  // 3. Mind — Moon
  {
    const m = P.Moon; const H = HOUSE_LORE[m.house - 1]; const L = PLANET_LORE.Moon;
    const tone = m.dignity === 'exalted' ? 'Your emotional ground is unusually steady.'
      : m.dignity === 'debilitated' ? 'Feelings run deep and can overwhelm; your work is to let them move rather than hide them.'
      : m.dignity === 'own' ? 'You are at home in your feelings and others feel it.' : '';
    make({
      kind: 'mind', planet: 'Moon', house: m.house,
      score: 75 + (m.dignity === 'debilitated' ? 6 : 0),
      title: `${/^[AEIOU]/.test(SIGNS[m.sign]) ? 'An' : 'A'} ${SIGNS[m.sign]} Moon`,
      subtitle: `${m.nakshatra} nakshatra · your inner weather`,
      insight: `Your mind is ${SIGN_STYLE[m.sign]}. ${tone} It feels safest through ${H.area}. When you feel off, return there first.`.replace(/\s+/g, ' '),
      question: L.question, action: L.action,
      basis: `Moon in ${SIGNS[m.sign]} (${m.nakshatra}, pada ${m.pada}), house ${m.house}, ${m.dignity}.`,
      hook: `${first}, your Moon was in ${m.nakshatra} the moment you arrived.`,
      journey: `Your mind feels safest ${H.scene}.`,
      obstacle: `But some days bring ${L.obstacle}.`,
      turn: `Your mind is ${SIGN_STYLE[m.sign]}. Come back to your ${H.short} to find your anchor.`,
    });
  }

  // 4/5. Gifts (exalted/own sign) and growth edges (debilitated)
  for (const p of ['Sun', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as PlanetId[]) {
    const pl = P[p]; const L = PLANET_LORE[p]; const H = HOUSE_LORE[pl.house - 1];
    if (pl.dignity === 'exalted' || pl.dignity === 'own') {
      make({
        kind: 'gift', planet: p, house: pl.house, score: pl.dignity === 'exalted' ? 78 : 70,
        title: `Your gift: ${L.archetype.replace('The ', '')}`,
        subtitle: `${p} ${pl.dignity === 'exalted' ? 'exalted' : 'at home'} in ${SIGNS[pl.sign]}`,
        insight: `${L.gift} It works best through your ${ordinal(pl.house)} house: ${H.area}. A gift you don’t use goes quiet.`,
        question: `Did I use my gift of ${L.essence} today, or keep it on the shelf?`,
        action: L.action,
        basis: `${p} ${pl.dignity} in ${SIGNS[pl.sign]}, house ${pl.house}.`,
        hook: `${first}, ${p} was ${pl.dignity === 'exalted' ? 'at full strength' : 'in its own home'} when you were born.`,
        journey: `It gave you a gift for ${L.essence}.`,
        obstacle: `Unused, even a gift becomes ${L.obstacle}.`,
        turn: L.gift,
      });
    } else if (pl.dignity === 'debilitated') {
      make({
        kind: 'edge', planet: p, house: pl.house, score: 76,
        title: `Your growth edge: ${p}`,
        subtitle: `${p} in ${SIGNS[pl.sign]} · learned, not given`,
        insight: `${L.shadow} This isn’t a flaw; it is the muscle your life is training. People with this placement often become masters of ${L.essence}, through ${H.area}, by practice instead of talent.`,
        question: L.question, action: L.action,
        basis: `${p} debilitated in ${SIGNS[pl.sign]}, house ${pl.house}.`,
        hook: `${first}, ${p} started weak in your chart. That is the interesting part.`,
        journey: `${L.essence.charAt(0).toUpperCase()}${L.essence.slice(1)} doesn’t come for free to you.`,
        obstacle: L.shadow,
        turn: `So you learn it on purpose, and learned strength lasts longer.`,
      });
    }
  }

  // 6. Focus — a house holding 3+ planets
  k.houses.forEach((ps, i) => {
    const grahas = ps.filter((p) => p !== 'Rahu' && p !== 'Ketu');
    if (ps.length >= 3 && grahas.length >= 2) {
      const h = i + 1; const H = HOUSE_LORE[i]; const lead = grahas[0];
      make({
        kind: 'focus', planet: lead, house: h, score: 74 + ps.length,
        title: `Life concentrates in your ${H.short}`,
        subtitle: `${ps.length} planets in house ${h}`,
        insight: `${ps.join(', ')} crowd into your ${ordinal(h)} house. A big share of your story happens in ${H.area}. Give it attention on purpose, or it will take it from you.`,
        question: `Am I shaping my ${H.short} today, or is it shaping me?`,
        action: `Make one deliberate choice about your ${H.short} today.`,
        basis: `${ps.join(', ')} together in house ${h} (${SIGNS[k.houseSigns[i]]}).`,
        hook: `${first}, ${ps.length} planets gathered in one corner of your sky.`,
        journey: `So much of your story happens ${H.scene}.`,
        obstacle: `When many voices share one room, it gets loud.`,
        turn: `Choose what this part of life is for, and it becomes your strength.`,
      });
    }
  });

  // 7. Rahu–Ketu axis — what to grow toward, what to release
  {
    const r = P.Rahu.house; const kh = P.Ketu.house; const R = HOUSE_LORE[r - 1]; const K = HOUSE_LORE[kh - 1];
    make({
      kind: 'axis', planet: 'Rahu', house: r, score: 66,
      title: `Grow toward ${R.short}`,
      subtitle: `Rahu in house ${r} · Ketu in house ${kh}`,
      insight: `Your nodes point the direction of growth. You arrived already skilled in ${K.area} (Ketu), so it feels safe, but it doesn’t feed you. The unfamiliar hunger is ${R.area} (Rahu). Lean in, but stay honest about why you want it.`,
      question: `Am I hiding in what is familiar, or stretching toward what is new?`,
      action: `Do one small, unfamiliar thing in your ${R.short} today.`,
      basis: `Rahu in house ${r} (${SIGNS[P.Rahu.sign]}), Ketu in house ${kh} (${SIGNS[P.Ketu.sign]}).`,
      hook: `${first}, you came in already good at your ${K.short}.`,
      journey: `But your soul is hungry for ${R.area}.`,
      obstacle: `Comfort keeps pulling you back to ${K.short}.`,
      turn: `Growth lives on the unfamiliar side. Walk that way.`,
    });
  }

  // 8. Purpose — 10th lord
  {
    const lord = houseLord(k, 10); const lh = P[lord].house; const H = HOUSE_LORE[lh - 1];
    make({
      kind: 'purpose', planet: lord, house: lh, score: 62,
      title: `Work that fits you`,
      subtitle: `10th lord ${lord} in house ${lh}`,
      insight: `Your career ruler is ${lord}, ${PLANET_LORE[lord].archetype.toLowerCase()}. It sits in your ${ordinal(lh)} house, so your public work grows best when it connects to ${H.area}. Work driven by ${PLANET_LORE[lord].essence} lasts.`,
      question: `Did my work today use ${PLANET_LORE[lord].essence}, or just fill hours?`,
      action: `Spend 30 focused minutes on the part of your work that matters most to you.`,
      basis: `10th house in ${SIGNS[k.houseSigns[9]]}; its lord ${lord} in house ${lh}.`,
      hook: `${first}, your work in the world is ruled by ${lord}.`,
      journey: `Your path to it runs through ${H.area}.`,
      obstacle: `Busy work can look like purpose: ${PLANET_LORE[lord].obstacle}.`,
      turn: `Work that uses ${PLANET_LORE[lord].essence} is the work that lasts.`,
    });
  }

  // 9. Discipline — Saturn's house
  {
    const s = P.Saturn; const H = HOUSE_LORE[s.house - 1]; const L = PLANET_LORE.Saturn;
    make({
      kind: 'discipline', planet: 'Saturn', house: s.house, score: 63 + (s.retrograde ? 2 : 0),
      title: `Saturn’s slow lesson`,
      subtitle: `Saturn in house ${s.house}${s.retrograde ? ' · retrograde' : ''}`,
      insight: `Saturn makes ${H.area} feel heavy, delayed or demanding. That’s not punishment. It’s where patient, unglamorous effort compounds into something solid by your mid-thirties and beyond.`,
      question: L.question,
      action: `Do one small, repeatable thing for your ${H.short} today.`,
      basis: `Saturn in ${SIGNS[s.sign]}, house ${s.house}${s.retrograde ? ', retrograde' : ''}.`,
      hook: `${first}, Saturn chose your ${H.short} as its classroom.`,
      journey: `So life keeps setting homework ${H.scene}.`,
      obstacle: `It feels like ${L.obstacle}, slower than everyone else.`,
      turn: `But what Saturn builds slowly, nothing can knock down.`,
    });
  }

  // 10. Love — 7th lord
  {
    const lord = houseLord(k, 7); const lh = P[lord].house; const H = HOUSE_LORE[lh - 1]; const L = PLANET_LORE[lord];
    make({
      kind: 'love', planet: lord, house: lh, score: 58 + (P.Venus.dignity === 'debilitated' ? 4 : 0),
      title: `How you partner`,
      subtitle: `7th house ${SIGNS[k.houseSigns[6]]} · lord ${lord} in house ${lh}`,
      insight: `You are drawn to partners with ${SIGN_STYLE[k.houseSigns[6]]} energy. Your partnership ruler ${lord} sits in your ${ordinal(lh)} house, so relationships grow (and get tested) around ${H.area}.`,
      question: `Did I show up for the people closest to me as who I really am?`,
      action: `Tell someone close to you one specific thing you appreciate about them.`,
      basis: `7th house in ${SIGNS[k.houseSigns[6]]}; its lord ${lord} in house ${lh}.`,
      hook: `${first}, your 7th house holds the story of your partnerships.`,
      journey: `You are drawn to ${SIGN_STYLE[k.houseSigns[6]]} people.`,
      obstacle: `Love gets tested around ${H.short}: ${L.obstacle}.`,
      turn: `The right bond grows where you both protect ${H.short}.`,
    });
  }

  // Rank, preferring planet variety in the top picks.
  const sorted = themes.sort((a, b) => b.score - a.score);
  const picked: Theme[] = []; const seen = new Set<string>();
  for (const t of sorted) if (!seen.has(t.planet)) { picked.push(t); seen.add(t.planet); }
  for (const t of sorted) if (!picked.includes(t)) picked.push(t);
  return picked;
}
