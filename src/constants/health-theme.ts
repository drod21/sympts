import type { HealthCategoryId, HealthSymbolName, SeverityLevel, VibeOption } from './types';

export const VIBE_OPTIONS: readonly VibeOption[] = [
  'Steady',
  'Rested',
  'Low energy',
  'Tender',
] as const;

export const SEVERITY_OPTIONS: readonly SeverityLevel[] = ['Mild', 'Moderate', 'Severe'] as const;

export const CategoryColors = {
  symptoms: '#2E8B8B',
  meds: '#6C63AC',
  food: '#D69E36',
  activities: '#4A7C9B',
  period: '#A35C7A',
} as const;

export const SeverityColors: Record<SeverityLevel, string> = {
  Mild: '#2E8B8B',
  Moderate: '#6C63AC',
  Severe: '#D46A6A',
};

export interface HealthPalette {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainerHigh: string;
  onSurface: string;
  onSurfaceVariant: string;
  outlineVariant: string;
  mildTint: string;
  moderateTint: string;
  severeTint: string;
  foodTint: string;
  activitiesTint: string;
  periodTint: string;
}

export const HealthPalettes: Record<'light' | 'dark', HealthPalette> = {
  light: {
    primary: '#006767',
    onPrimary: '#FFFFFF',
    primaryContainer: '#E6F3F3',
    onPrimaryContainer: '#003737',
    surface: '#F4F7F9',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#EDF2F5',
    surfaceContainerHigh: '#DCE3E8',
    onSurface: '#182026',
    onSurfaceVariant: '#52606D',
    outlineVariant: '#DCE3E8',
    mildTint: '#E6F3F3',
    moderateTint: '#EFEEF8',
    severeTint: '#FBF0F0',
    foodTint: '#FBF4E4',
    activitiesTint: '#EBF2F7',
    periodTint: '#F6ECF1',
  },
  dark: {
    primary: '#7ED5D4',
    onPrimary: '#003737',
    primaryContainer: '#163535',
    onPrimaryContainer: '#C8E9E8',
    surface: '#121821',
    surfaceContainerLowest: '#1D2532',
    surfaceContainerLow: '#18202B',
    surfaceContainerHigh: '#263141',
    onSurface: '#E6ECF2',
    onSurfaceVariant: '#9AA5B4',
    outlineVariant: '#2A3444',
    mildTint: '#162C30',
    moderateTint: '#25243D',
    severeTint: '#342228',
    foodTint: '#332B1A',
    activitiesTint: '#1B2C38',
    periodTint: '#31202B',
  },
};

export interface QuickLogCategory {
  id: HealthCategoryId;
  shortLabel: string;
  fullLabel: string;
  subtitle: string;
  symbol: HealthSymbolName;
  color: string;
  tintKey: keyof Pick<
    HealthPalette,
    'mildTint' | 'moderateTint' | 'foodTint' | 'activitiesTint' | 'periodTint'
  >;
}

export const QUICK_LOG_CATEGORIES: readonly QuickLogCategory[] = [
  {
    id: 'symptoms',
    shortLabel: 'Symptom',
    fullLabel: 'Symptoms',
    subtitle: 'Tap to log severity',
    symbol: 'sparkles',
    color: CategoryColors.symptoms,
    tintKey: 'mildTint',
  },
  {
    id: 'meds',
    shortLabel: 'Meds',
    fullLabel: 'Medications',
    subtitle: '8:15 AM',
    symbol: 'pills.fill',
    color: CategoryColors.meds,
    tintKey: 'moderateTint',
  },
  {
    id: 'food',
    shortLabel: 'Food',
    fullLabel: 'Food',
    subtitle: '9:05 AM',
    symbol: 'fork.knife',
    color: CategoryColors.food,
    tintKey: 'foodTint',
  },
  {
    id: 'activities',
    shortLabel: 'Activity',
    fullLabel: 'Activities',
    subtitle: '25m walk',
    symbol: 'leaf.fill',
    color: CategoryColors.activities,
    tintKey: 'activitiesTint',
  },
  {
    id: 'period',
    shortLabel: 'Period',
    fullLabel: 'Period',
    subtitle: 'Day 2',
    symbol: 'drop.fill',
    color: CategoryColors.period,
    tintKey: 'periodTint',
  },
] as const;

export interface WeekDayItem {
  id: number;
  weekday: string;
  dayNumber: string;
  fullDateLabel: string;
  dots: readonly string[];
}

export const THIS_WEEK_DAYS: readonly WeekDayItem[] = [
  {
    id: 20,
    weekday: 'S',
    dayNumber: '20',
    fullDateLabel: 'Sunday, Dec 20',
    dots: [CategoryColors.meds],
  },
  {
    id: 21,
    weekday: 'M',
    dayNumber: '21',
    fullDateLabel: 'Monday, Dec 21',
    dots: [CategoryColors.symptoms],
  },
  {
    id: 22,
    weekday: 'T',
    dayNumber: '22',
    fullDateLabel: 'Tuesday, Dec 22',
    dots: [CategoryColors.food],
  },
  {
    id: 23,
    weekday: 'W',
    dayNumber: '23',
    fullDateLabel: 'Wednesday, Dec 23',
    dots: [CategoryColors.activities],
  },
  {
    id: 24,
    weekday: 'T',
    dayNumber: '24',
    fullDateLabel: 'Thursday, Dec 24',
    dots: [CategoryColors.symptoms, CategoryColors.meds],
  },
  {
    id: 25,
    weekday: 'F',
    dayNumber: '25',
    fullDateLabel: 'Friday, Dec 25',
    dots: [CategoryColors.period, CategoryColors.food],
  },
  {
    id: 26,
    weekday: 'S',
    dayNumber: '26',
    fullDateLabel: 'Saturday, Dec 26',
    dots: [CategoryColors.symptoms, CategoryColors.meds],
  },
] as const;

export interface HealthEntry {
  id: string;
  category: HealthCategoryId;
  severity?: SeverityLevel;
  time: string;
  title: string;
  notes: string;
}

export const INITIAL_HIGHLIGHTS: readonly HealthEntry[] = [
  {
    id: 'entry-1',
    category: 'symptoms',
    severity: 'Moderate',
    time: '11:20 AM',
    title: 'Tension Headache',
    notes: 'Slows focus during morning reading • Screen time.',
  },
  {
    id: 'entry-2',
    category: 'meds',
    time: '08:15 AM',
    title: 'Magnesium Glycinate 200mg',
    notes: '1 capsule with a full glass of water.',
  },
];

export const ALL_TODAY_COUNT_BASE = 5;

export function getCategoryMeta(category: HealthCategoryId): QuickLogCategory {
  return (
    QUICK_LOG_CATEGORIES.find((item) => item.id === category) ?? QUICK_LOG_CATEGORIES[0]
  );
}

export function getSeverityTint(palette: HealthPalette, severity: SeverityLevel): string {
  switch (severity) {
    case 'Mild':
      return palette.mildTint;
    case 'Moderate':
      return palette.moderateTint;
    case 'Severe':
      return palette.severeTint;
  }
}
