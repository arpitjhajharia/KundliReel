import type { PlanetId } from '../astro/constants';

export interface PlanetLore {
  archetype: string;
  essence: string;
  gift: string;
  shadow: string;
  chapter: string;
  question: string;
  action: string;
  obstacle: string;
  color: string;
}

export const PLANET_LORE: Record<PlanetId, PlanetLore> = {
  Sun: {
    archetype: 'The Sovereign', essence: 'purpose and the courage to be seen',
    gift: 'You carry natural authority. People orient around you when you stand in your purpose.',
    shadow: 'Your light dims when you wait for approval before you act.',
    chapter: 'This chapter asks you to step forward and own your direction.',
    question: 'Where am I waiting for permission I don’t actually need?',
    action: 'Make one decision today without asking anyone first.',
    obstacle: 'the shadow of other people’s expectations', color: '#F5A623',
  },
  Moon: {
    archetype: 'The Nurturer', essence: 'feelings, memory and belonging',
    gift: 'You read moods like weather. Your care makes people feel at home.',
    shadow: 'When you feel unsafe, your mind swings and you lose your anchor.',
    chapter: 'This chapter turns you inward: home, feelings, and the need to feel held.',
    question: 'What does my body need to feel safe right now?',
    action: 'Pause three times today and name the feeling you’re having.',
    obstacle: 'waves of shifting moods', color: '#C9D6FF',
  },
  Mars: {
    archetype: 'The Warrior', essence: 'drive, courage and the will to start',
    gift: 'You have fire. When you commit, you move faster than anyone around you.',
    shadow: 'Your fire turns into frustration or impulsive fights when it has nowhere to go.',
    chapter: 'This chapter hands you fire: ambition, competition, and energy to begin things.',
    question: 'What would I start today if I weren’t afraid of the friction?',
    action: 'Do the hardest task first, before noon.',
    obstacle: 'a wall of friction', color: '#E5484D',
  },
  Mercury: {
    archetype: 'The Messenger', essence: 'thinking, words and exchange',
    gift: 'Your mind is quick and adaptable. Words and ideas are your currency.',
    shadow: 'Your mind scatters, overthinks, and says yes when it means maybe.',
    chapter: 'This chapter is about skills, words and deals: learning fast, connecting, trading ideas.',
    question: 'What am I saying yes to with my words that I don’t mean?',
    action: 'Write down one idea and share it with one person today.',
    obstacle: 'a storm of scattered thoughts', color: '#30A46C',
  },
  Jupiter: {
    archetype: 'The Teacher', essence: 'wisdom, faith and growth',
    gift: 'You grow by understanding. Luck tends to find you when you act with integrity.',
    shadow: 'You over-promise, over-believe, or wait for faith to do the work.',
    chapter: 'This chapter expands you: teachers, learning, children and wider horizons.',
    question: 'What am I learning right now, and who could I pass it to?',
    action: 'Spend 20 minutes learning something that stretches you.',
    obstacle: 'a fog of easy optimism', color: '#FFC53D',
  },
  Venus: {
    archetype: 'The Lover', essence: 'love, beauty and what you value',
    gift: 'You attract. Beauty, harmony and the right people come easily when you value yourself.',
    shadow: 'You trade what you truly want for what is pleasant or keeps the peace.',
    chapter: 'This chapter is about relationships, comfort, art and what you truly value.',
    question: 'Am I choosing what I love, or only what is comfortable?',
    action: 'Make or notice one beautiful thing on purpose today.',
    obstacle: 'the soft pull of easy comfort', color: '#F76B9B',
  },
  Saturn: {
    archetype: 'The Elder', essence: 'discipline, time and earned mastery',
    gift: 'You can endure. What you build slowly does not fall down.',
    shadow: 'Fear of failing makes you freeze, delay, or carry more weight than is yours.',
    chapter: 'This chapter is slow and serious: responsibility, structure, rewards that come from patience.',
    question: 'What small thing, repeated daily, would my future self thank me for?',
    action: 'Do one boring, important task today without complaining.',
    obstacle: 'a long, steep climb', color: '#6E7FD6',
  },
  Rahu: {
    archetype: 'The Seeker', essence: 'hunger, ambition and the unfamiliar',
    gift: 'You are drawn to the new. You can break into worlds others think are closed.',
    shadow: 'The hunger never feels full; you chase things to be seen, not to be whole.',
    chapter: 'This chapter amplifies desire: sudden openings, unconventional paths, a hunger for more.',
    question: 'Is this desire truly mine, or am I chasing it to be seen?',
    action: 'Before one big “want” today, ask: will this matter in a year?',
    obstacle: 'a hall of mirrors', color: '#8E4EC6',
  },
  Ketu: {
    archetype: 'The Mystic', essence: 'detachment, intuition and old mastery',
    gift: 'You already know things you were never taught. Your intuition is a quiet superpower.',
    shadow: 'You dismiss your own skills or drift away instead of showing up.',
    chapter: 'This chapter strips things back: detachment, inner life, endings that make space.',
    question: 'What am I holding onto that has already let go of me?',
    action: 'Remove one thing (an app, a habit, an object) that no longer fits.',
    obstacle: 'a mist of disconnection', color: '#A18072',
  },
};

export type Setting =
  | 'field' | 'garden' | 'hills' | 'house' | 'stage' | 'track'
  | 'bench' | 'cave' | 'temple' | 'city' | 'crowd' | 'ocean';

export interface HouseLore { area: string; short: string; setting: Setting; scene: string }

export const HOUSE_LORE: HouseLore[] = [
  { area: 'self, body and first impressions', short: 'self', setting: 'field', scene: 'standing alone in an open field' },
  { area: 'money, voice and family values', short: 'resources', setting: 'garden', scene: 'tending a garden of what you own' },
  { area: 'courage, skills and siblings', short: 'courage', setting: 'hills', scene: 'climbing small hills, one skill at a time' },
  { area: 'home, mother and inner peace', short: 'home', setting: 'house', scene: 'walking back toward home' },
  { area: 'creativity, romance and children', short: 'creativity', setting: 'stage', scene: 'stepping onto a stage' },
  { area: 'health, daily work and rivals', short: 'routines', setting: 'track', scene: 'running the same track every day' },
  { area: 'partnership and marriage', short: 'partnership', setting: 'bench', scene: 'walking toward someone waiting' },
  { area: 'transformation, secrets and shared resources', short: 'transformation', setting: 'cave', scene: 'walking into a deep cave' },
  { area: 'beliefs, teachers and long journeys', short: 'meaning', setting: 'temple', scene: 'on the long road to a temple' },
  { area: 'career and public life', short: 'career', setting: 'city', scene: 'walking into the city of your work' },
  { area: 'friends, networks and gains', short: 'community', setting: 'crowd', scene: 'moving through a crowd of your people' },
  { area: 'rest, solitude and the spiritual', short: 'solitude', setting: 'ocean', scene: 'standing at the edge of a quiet sea' },
];

export const SIGN_STYLE = [
  'bold and direct', 'steady and sensual', 'curious and quick', 'protective and feeling',
  'warm and radiant', 'precise and helpful', 'graceful and fair', 'intense and private',
  'free and philosophical', 'ambitious and patient', 'independent and visionary', 'dreamy and compassionate',
];

export const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 >> 3) ^ 1 && n % 10] || 'th'}`;
