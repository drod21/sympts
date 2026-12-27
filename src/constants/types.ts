import type { ImageProps } from '@expo/ui/swift-ui';

export type HealthSymbolName = NonNullable<ImageProps['systemName']>;

export type HealthCategoryId = 'symptoms' | 'meds' | 'food' | 'activities' | 'period';
export type SeverityLevel = 'Mild' | 'Moderate' | 'Severe';
export type VibeOption = 'Steady' | 'Rested' | 'Low energy' | 'Tender';
