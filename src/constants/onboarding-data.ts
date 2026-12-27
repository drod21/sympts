export type QuadrantId = 'high-unpleasant' | 'high-pleasant' | 'low-unpleasant' | 'low-pleasant';

export interface QuadrantConfig {
  id: QuadrantId;
  label: string;
  shortLabel: string;
  energy: 'High Energy' | 'Low Energy';
  valence: 'Unpleasant' | 'Pleasant';
  color: string;
  colorSoft: string;
  onColor: string;
  /** Default grid anchor (col, row) for centering the 2D bubble canvas */
  centerCol: number;
  centerRow: number;
}

export interface EmotionItem {
  id: string;
  label: string;
  definition: string;
  quadrant: QuadrantId;
  col: number;
  row: number;
}

export interface OnboardingGoal {
  id: string;
  label: string;
  accent: string;
  shape: 'leaf' | 'twin' | 'shield' | 'orbit';
}

export interface OnboardingCheckInResult {
  goals: string[];
  emotion: EmotionItem | null;
  note: string;
  activities: string[];
  companions: string[];
  location: string[];
  dailyFrequency: number | null;
  reminderSlot: { label: string; hour: number; minute: number } | null;
  completedAt: string;
}

export const QUADRANTS: Record<QuadrantId, QuadrantConfig> = {
  'high-unpleasant': {
    id: 'high-unpleasant',
    label: 'High Energy\nUnpleasant',
    shortLabel: 'Tense',
    energy: 'High Energy',
    valence: 'Unpleasant',
    color: '#F0444C',
    colorSoft: 'rgba(240, 68, 76, 0.16)',
    onColor: '#111214',
    centerCol: 1,
    centerRow: 1,
  },
  'high-pleasant': {
    id: 'high-pleasant',
    label: 'High Energy\nPleasant',
    shortLabel: 'Energized',
    energy: 'High Energy',
    valence: 'Pleasant',
    color: '#F7C948',
    colorSoft: 'rgba(247, 201, 72, 0.18)',
    onColor: '#111214',
    centerCol: 4,
    centerRow: 1,
  },
  'low-unpleasant': {
    id: 'low-unpleasant',
    label: 'Low Energy\nUnpleasant',
    shortLabel: 'Drained',
    energy: 'Low Energy',
    valence: 'Unpleasant',
    color: '#5A9CF8',
    colorSoft: 'rgba(90, 156, 248, 0.16)',
    onColor: '#111214',
    centerCol: 1,
    centerRow: 4,
  },
  'low-pleasant': {
    id: 'low-pleasant',
    label: 'Low Energy\nPleasant',
    shortLabel: 'Calm',
    energy: 'Low Energy',
    valence: 'Pleasant',
    color: '#4CD994',
    colorSoft: 'rgba(76, 217, 148, 0.16)',
    onColor: '#111214',
    centerCol: 4,
    centerRow: 4,
  },
};

export const QUADRANT_LIST: QuadrantConfig[] = [
  QUADRANTS['high-unpleasant'],
  QUADRANTS['high-pleasant'],
  QUADRANTS['low-unpleasant'],
  QUADRANTS['low-pleasant'],
];

/**
 * 6x6 emotion grid (36 states, 9 per quadrant) for the elastic pannable picker.
 * Top-left: high-unpleasant (cols 0-2, rows 0-2)
 * Top-right: high-pleasant (cols 3-5, rows 0-2)
 * Bottom-left: low-unpleasant (cols 0-2, rows 3-5)
 * Bottom-right: low-pleasant (cols 3-5, rows 3-5)
 */
export const EMOTIONS: EmotionItem[] = [
  // High Energy · Unpleasant (0..2, 0..2)
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    definition: 'Feeling stretched past your current capacity',
    quadrant: 'high-unpleasant',
    col: 0,
    row: 0,
  },
  {
    id: 'stressed',
    label: 'Stressed',
    definition: 'Strained under pressure or demanding tasks',
    quadrant: 'high-unpleasant',
    col: 1,
    row: 0,
  },
  {
    id: 'restless',
    label: 'Restless',
    definition: 'Unable to settle, mind or body pacing',
    quadrant: 'high-unpleasant',
    col: 2,
    row: 0,
  },
  {
    id: 'frustrated',
    label: 'Frustrated',
    definition: 'Blocked from moving forward the way you hoped',
    quadrant: 'high-unpleasant',
    col: 0,
    row: 1,
  },
  {
    id: 'anxious',
    label: 'Anxious',
    definition: 'On edge about something uncertain ahead',
    quadrant: 'high-unpleasant',
    col: 1,
    row: 1,
  },
  {
    id: 'tense',
    label: 'Tense',
    definition: 'Holding tightness in your thoughts or body',
    quadrant: 'high-unpleasant',
    col: 2,
    row: 1,
  },
  {
    id: 'irritated',
    label: 'Irritated',
    definition: 'Prickly or worn thin by small frictions',
    quadrant: 'high-unpleasant',
    col: 0,
    row: 2,
  },
  {
    id: 'concerned',
    label: 'Concerned',
    definition: 'Carrying quiet worry about something that matters',
    quadrant: 'high-unpleasant',
    col: 1,
    row: 2,
  },
  {
    id: 'uneasy',
    label: 'Uneasy',
    definition: 'Sensing something feels slightly off balance',
    quadrant: 'high-unpleasant',
    col: 2,
    row: 2,
  },

  // High Energy · Pleasant (3..5, 0..2)
  {
    id: 'energized',
    label: 'Energized',
    definition: 'Full of momentum and ready to move',
    quadrant: 'high-pleasant',
    col: 3,
    row: 0,
  },
  {
    id: 'excited',
    label: 'Excited',
    definition: 'Eagerly looking forward to what comes next',
    quadrant: 'high-pleasant',
    col: 4,
    row: 0,
  },
  {
    id: 'inspired',
    label: 'Inspired',
    definition: 'Sparked with fresh ideas and creative pull',
    quadrant: 'high-pleasant',
    col: 5,
    row: 0,
  },
  {
    id: 'curious',
    label: 'Curious',
    definition: 'Drawn to explore and learn more closely',
    quadrant: 'high-pleasant',
    col: 3,
    row: 1,
  },
  {
    id: 'focused',
    label: 'Focused',
    definition: 'Engaged in one clear idea or activity',
    quadrant: 'high-pleasant',
    col: 4,
    row: 1,
  },
  {
    id: 'motivated',
    label: 'Motivated',
    definition: 'Driven with clear purpose toward a goal',
    quadrant: 'high-pleasant',
    col: 5,
    row: 1,
  },
  {
    id: 'pleasant',
    label: 'Pleasant',
    definition: 'Light, warm, and quietly enjoying the moment',
    quadrant: 'high-pleasant',
    col: 3,
    row: 2,
  },
  {
    id: 'playful',
    label: 'Playful',
    definition: 'Open to humor, curiosity, and spontaneity',
    quadrant: 'high-pleasant',
    col: 4,
    row: 2,
  },
  {
    id: 'upbeat',
    label: 'Upbeat',
    definition: 'Optimistic with a steady lift in mood',
    quadrant: 'high-pleasant',
    col: 5,
    row: 2,
  },

  // Low Energy · Unpleasant (0..2, 3..5)
  {
    id: 'tired',
    label: 'Tired',
    definition: 'Low on physical or mental battery right now',
    quadrant: 'low-unpleasant',
    col: 0,
    row: 3,
  },
  {
    id: 'bored',
    label: 'Bored',
    definition: 'Unengaged and missing a spark of interest',
    quadrant: 'low-unpleasant',
    col: 1,
    row: 3,
  },
  {
    id: 'disconnected',
    label: 'Disconnected',
    definition: 'Feeling at a distance from people or surroundings',
    quadrant: 'low-unpleasant',
    col: 2,
    row: 3,
  },
  {
    id: 'drained',
    label: 'Drained',
    definition: 'Depleted after giving a lot of effort',
    quadrant: 'low-unpleasant',
    col: 0,
    row: 4,
  },
  {
    id: 'down',
    label: 'Down',
    definition: 'Carrying a heavier, quieter low mood',
    quadrant: 'low-unpleasant',
    col: 1,
    row: 4,
  },
  {
    id: 'lonely',
    label: 'Lonely',
    definition: 'Wishing for closer connection or company',
    quadrant: 'low-unpleasant',
    col: 2,
    row: 4,
  },
  {
    id: 'burnout',
    label: 'Burned Out',
    definition: 'Deeply fatigued from sustained strain',
    quadrant: 'low-unpleasant',
    col: 0,
    row: 5,
  },
  {
    id: 'discouraged',
    label: 'Discouraged',
    definition: 'Losing confidence after setbacks or effort',
    quadrant: 'low-unpleasant',
    col: 1,
    row: 5,
  },
  {
    id: 'numb',
    label: 'Numb',
    definition: 'Muted or flat, with feelings hard to reach',
    quadrant: 'low-unpleasant',
    col: 2,
    row: 5,
  },

  // Low Energy · Pleasant (3..5, 3..5)
  {
    id: 'calm',
    label: 'Calm',
    definition: 'Steady, unhurried, and grounded inside',
    quadrant: 'low-pleasant',
    col: 3,
    row: 3,
  },
  {
    id: 'at-ease',
    label: 'At Ease',
    definition: 'Relaxed without tension or urgency',
    quadrant: 'low-pleasant',
    col: 4,
    row: 3,
  },
  {
    id: 'content',
    label: 'Content',
    definition: 'Satisfied with things just as they are',
    quadrant: 'low-pleasant',
    col: 5,
    row: 3,
  },
  {
    id: 'thoughtful',
    label: 'Thoughtful',
    definition: 'Reflective and quietly taking things in',
    quadrant: 'low-pleasant',
    col: 3,
    row: 4,
  },
  {
    id: 'peaceful',
    label: 'Peaceful',
    definition: 'Still, clear, and gently restored',
    quadrant: 'low-pleasant',
    col: 4,
    row: 4,
  },
  {
    id: 'grateful',
    label: 'Grateful',
    definition: 'Noticing and appreciating what feels good',
    quadrant: 'low-pleasant',
    col: 5,
    row: 4,
  },
  {
    id: 'relaxed',
    label: 'Relaxed',
    definition: 'Unwound in both mind and body',
    quadrant: 'low-pleasant',
    col: 3,
    row: 5,
  },
  {
    id: 'balanced',
    label: 'Balanced',
    definition: 'Centered and able to meet what comes',
    quadrant: 'low-pleasant',
    col: 4,
    row: 5,
  },
  {
    id: 'rested',
    label: 'Rested',
    definition: 'Recharged and gently ready for the day',
    quadrant: 'low-pleasant',
    col: 5,
    row: 5,
  },
];

export const ONBOARDING_GOALS: OnboardingGoal[] = [
  {
    id: 'clarity',
    label: 'Put clearer words to how I feel each day',
    accent: '#4CD994',
    shape: 'leaf',
  },
  {
    id: 'patterns',
    label: 'Notice patterns between habits and mood',
    accent: '#F7C948',
    shape: 'orbit',
  },
  {
    id: 'stress',
    label: 'Handle stress and anxious moments better',
    accent: '#F0444C',
    shape: 'shield',
  },
  {
    id: 'relationships',
    label: 'Show up more intentionally with others',
    accent: '#5A9CF8',
    shape: 'twin',
  },
];

export const STORY_PATTERN_BARS = [
  { label: 'Focused', count: 5, ratio: 0.92, color: '#F7C948', shape: 'vessel' as const },
  { label: 'Calm', count: 4, ratio: 0.78, color: '#4CD994', shape: 'clover' as const },
  { label: 'Energized', count: 4, ratio: 0.74, color: '#F7B733', shape: 'sun' as const },
  { label: 'Restless', count: 3, ratio: 0.56, color: '#F0444C', shape: 'hex' as const },
  { label: 'Drained', count: 2, ratio: 0.42, color: '#5A9CF8', shape: 'drop' as const },
];

export const CONTEXT_GROUPS = {
  activities: ['Working', 'Resting', 'Eating', 'Exercise', 'Hobbies', 'Commuting'],
  companions: ['By Myself', 'Friends', 'Family', 'Co-Workers', 'Pets'],
  locations: ['Home', 'Work', 'Outside', 'School', 'In Transit'],
} as const;

export const FREQUENCY_OPTIONS = [
  { value: 1, title: '1 per day', subtitle: '' },
  { value: 2, title: '2 per day', subtitle: '(recommended)' },
  { value: 3, title: '3 per day', subtitle: '' },
  { value: 4, title: '4 per day', subtitle: '' },
] as const;

export const REMINDER_PRESETS = [
  { label: 'Morning', hour: 8, minute: 15 },
  { label: 'Afternoon', hour: 14, minute: 0 },
  { label: 'Evening', hour: 20, minute: 30 },
] as const;
