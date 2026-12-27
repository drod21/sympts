import { CategoryColors, SeverityColors } from '@/constants/health-theme';

export type InsightsRange = '7D' | '30D' | '90D';
export type SymptomFilter = 'All Symptoms' | 'Fatigue' | 'Headache' | 'Bloating';

export const INSIGHTS_RANGES: readonly InsightsRange[] = ['7D', '30D', '90D'] as const;
export const SYMPTOM_FILTERS: readonly SymptomFilter[] = [
  'All Symptoms',
  'Fatigue',
  'Headache',
  'Bloating',
] as const;

export interface TrendBarColumn {
  id: string;
  label: string;
  mild: number;
  moderate: number;
  severe: number;
}

export interface ContextPattern {
  id: string;
  label: string;
  count: number;
  progress: number;
  color: string;
  tintKey: 'foodTint' | 'activitiesTint' | 'mildTint';
}

export interface TopSymptomItem {
  name: string;
  count: number;
}

export interface TopMedicationItem {
  name: string;
  dosage: string;
  count: number;
}

export interface InsightsSnapshot {
  periodLabel: string;
  takeaway: string;
  bars: readonly TrendBarColumn[];
  contexts: readonly ContextPattern[];
  topSymptoms: readonly TopSymptomItem[];
  medications: readonly TopMedicationItem[];
  cycleWindow: string;
  cycleSummary: string;
}

export const INSIGHTS_COLORS = {
  mild: SeverityColors.Mild,
  moderate: SeverityColors.Moderate,
  severe: SeverityColors.Severe,
  warmOchre: CategoryColors.food,
  slateBlue: CategoryColors.activities,
  dustyPlum: CategoryColors.period,
  dustyPlumTintLight: '#F9F2F5',
  dustyPlumTintDark: '#31202B',
  dustyPlumBorderLight: '#E8D5DE',
  dustyPlumBorderDark: '#523244',
} as const;

export const INSIGHTS_BY_RANGE: Record<InsightsRange, InsightsSnapshot> = {
  '7D': {
    periodLabel: 'Dec 20 – 26',
    takeaway: '4 symptom days this week — mostly Mild to Moderate.',
    bars: [
      { id: 'mon', label: 'M', mild: 24, moderate: 16, severe: 0 },
      { id: 'tue', label: 'T', mild: 0, moderate: 0, severe: 0 },
      { id: 'wed', label: 'W', mild: 16, moderate: 24, severe: 16 },
      { id: 'thu', label: 'T', mild: 20, moderate: 0, severe: 0 },
      { id: 'fri', label: 'F', mild: 0, moderate: 0, severe: 0 },
      { id: 'sat', label: 'S', mild: 28, moderate: 20, severe: 0 },
      { id: 'sun', label: 'S', mild: 0, moderate: 0, severe: 0 },
    ],
    contexts: [
      {
        id: 'post-meal',
        label: '#Post-Meal',
        count: 5,
        progress: 0.8,
        color: INSIGHTS_COLORS.warmOchre,
        tintKey: 'foodTint',
      },
      {
        id: 'at-work',
        label: '#At Work',
        count: 4,
        progress: 0.67,
        color: INSIGHTS_COLORS.slateBlue,
        tintKey: 'activitiesTint',
      },
      {
        id: 'late-afternoon',
        label: 'Late Afternoon',
        count: 3,
        progress: 0.5,
        color: INSIGHTS_COLORS.mild,
        tintKey: 'mildTint',
      },
    ],
    topSymptoms: [
      { name: 'Fatigue', count: 5 },
      { name: 'Headache', count: 4 },
      { name: 'Bloating', count: 3 },
    ],
    medications: [
      { name: 'Magnesium', dosage: '400 mg', count: 5 },
      { name: 'Ibuprofen', dosage: '200 mg', count: 3 },
      { name: 'Sumatriptan', dosage: '50 mg', count: 1 },
    ],
    cycleWindow: 'Days 1–3',
    cycleSummary: 'Fatigue and headaches logged most often on Days 1–3.',
  },
  '30D': {
    periodLabel: 'Nov 27 – Dec 26',
    takeaway: '14 symptom days this month — Mild fatigue most common.',
    bars: [
      { id: 'w1', label: 'W1', mild: 22, moderate: 14, severe: 0 },
      { id: 'w2', label: 'W2', mild: 28, moderate: 22, severe: 12 },
      { id: 'w3', label: 'W3', mild: 18, moderate: 12, severe: 0 },
      { id: 'w4', label: 'W4', mild: 24, moderate: 18, severe: 14 },
      { id: 'w5', label: 'W5', mild: 14, moderate: 0, severe: 0 },
      { id: 'w6', label: 'W6', mild: 26, moderate: 16, severe: 0 },
      { id: 'w7', label: 'W7', mild: 10, moderate: 0, severe: 0 },
    ],
    contexts: [
      {
        id: 'post-meal',
        label: '#Post-Meal',
        count: 16,
        progress: 0.84,
        color: INSIGHTS_COLORS.warmOchre,
        tintKey: 'foodTint',
      },
      {
        id: 'at-work',
        label: '#At Work',
        count: 13,
        progress: 0.68,
        color: INSIGHTS_COLORS.slateBlue,
        tintKey: 'activitiesTint',
      },
      {
        id: 'late-afternoon',
        label: 'Late Afternoon',
        count: 10,
        progress: 0.52,
        color: INSIGHTS_COLORS.mild,
        tintKey: 'mildTint',
      },
    ],
    topSymptoms: [
      { name: 'Fatigue', count: 16 },
      { name: 'Headache', count: 12 },
      { name: 'Bloating', count: 9 },
    ],
    medications: [
      { name: 'Magnesium', dosage: '400 mg', count: 22 },
      { name: 'Ibuprofen', dosage: '200 mg', count: 8 },
      { name: 'Sumatriptan', dosage: '50 mg', count: 3 },
    ],
    cycleWindow: 'Days 1–3',
    cycleSummary: 'Fatigue and headaches logged most often on Days 1–3.',
  },
  '90D': {
    periodLabel: 'Sep 28 – Dec 26',
    takeaway: '38 symptom days over 90 days — steady Mild baseline.',
    bars: [
      { id: 'b1', label: 'Oct', mild: 26, moderate: 20, severe: 14 },
      { id: 'b2', label: 'Oct', mild: 20, moderate: 12, severe: 0 },
      { id: 'b3', label: 'Nov', mild: 30, moderate: 18, severe: 10 },
      { id: 'b4', label: 'Nov', mild: 18, moderate: 10, severe: 0 },
      { id: 'b5', label: 'Nov', mild: 22, moderate: 14, severe: 0 },
      { id: 'b6', label: 'Dec', mild: 24, moderate: 16, severe: 12 },
      { id: 'b7', label: 'Dec', mild: 16, moderate: 12, severe: 0 },
    ],
    contexts: [
      {
        id: 'post-meal',
        label: '#Post-Meal',
        count: 42,
        progress: 0.86,
        color: INSIGHTS_COLORS.warmOchre,
        tintKey: 'foodTint',
      },
      {
        id: 'at-work',
        label: '#At Work',
        count: 35,
        progress: 0.72,
        color: INSIGHTS_COLORS.slateBlue,
        tintKey: 'activitiesTint',
      },
      {
        id: 'late-afternoon',
        label: 'Late Afternoon',
        count: 24,
        progress: 0.49,
        color: INSIGHTS_COLORS.mild,
        tintKey: 'mildTint',
      },
    ],
    topSymptoms: [
      { name: 'Fatigue', count: 44 },
      { name: 'Headache', count: 31 },
      { name: 'Bloating', count: 24 },
    ],
    medications: [
      { name: 'Magnesium', dosage: '400 mg', count: 64 },
      { name: 'Ibuprofen', dosage: '200 mg', count: 21 },
      { name: 'Sumatriptan', dosage: '50 mg', count: 7 },
    ],
    cycleWindow: 'Days 1–3',
    cycleSummary: 'Fatigue and headaches recur most consistently on Days 1–3.',
  },
};

export function filterTrendBars(
  bars: readonly TrendBarColumn[],
  filter: SymptomFilter
): TrendBarColumn[] {
  if (filter === 'All Symptoms') {
    return [...bars];
  }
  const scale = filter === 'Fatigue' ? 0.78 : filter === 'Headache' ? 0.65 : 0.52;
  return bars.map((bar, index) => {
    const keepDay =
      filter === 'Fatigue'
        ? index % 2 === 0 || index === 5
        : filter === 'Headache'
          ? index === 0 || index === 2 || index === 5
          : index === 0 || index === 3 || index === 5;
    if (!keepDay) {
      return { ...bar, mild: 0, moderate: 0, severe: 0 };
    }
    return {
      ...bar,
      mild: Math.round(bar.mild * scale),
      moderate: Math.round(bar.moderate * scale),
      severe: filter === 'Bloating' ? 0 : Math.round(bar.severe * scale),
    };
  });
}

export function getFilteredTakeaway(
  snapshot: InsightsSnapshot,
  range: InsightsRange,
  filter: SymptomFilter
): string {
  if (filter === 'All Symptoms') {
    return snapshot.takeaway;
  }
  const rangePhrase = range === '7D' ? 'this week' : range === '30D' ? 'this month' : 'over 90 days';
  return `${filter} logged mostly as Mild to Moderate ${rangePhrase}.`;
}
