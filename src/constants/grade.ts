import { SeverityLevel } from './types';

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

export const Grade = {
  floor: '#0E1014',
  panel: '#1b1f26',
  raised: '#334155',
  muted: '#232830',
  edge: '#2A2F38',
  edgeStrong: '#3B424D',
  controlEdge: '#687282',
  controlEdgeStrong: '#858F9F',
} as const

export const Ink = {
  full: '#F2F4F7',
  quiet: '#AEB6C2',
  faint: '#7E8796',
} as const

export const LightGrade = {
  floor: '#ECF4F8',
  panel: '#FFFFFF',
  raised: '#E5EEF3',
  muted: '#D7E4EC',
  edge: '#CADBE5',
  edgeStrong: '#A3BCCB',
  controlEdge: '#6B8291',
  controlEdgeStrong: '#546A78',
} as const satisfies Record<keyof typeof Grade, string>

export const LightInk = {
  full: '#0E1014',
  quiet: '#4A5261',
  faint: '#5D6675',
} as const satisfies Record<keyof typeof Ink, string>

const SHORTHAND_HEX = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i
const ALPHA_HEX = /^#[0-9a-f]{8}$/i

function alphaDigits(value: number): string {
  return Math.round(value * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase()
}

function expandShorthand(hex: string): string {
  const match = SHORTHAND_HEX.exec(hex)
  if (!match) return hex
  return `#${match[1]}${match[1]}${match[2]}${match[2]}${match[3]}${match[3]}`
}

export function alpha(hex: string, amount: number): string {
  const clamped = Math.min(1, Math.max(0, amount))
  const rgb = expandShorthand(hex)
  if (ALPHA_HEX.test(rgb)) {
    const existingAlpha = parseInt(rgb.slice(7), 16) / 255
    return `${rgb.slice(0, 7)}${alphaDigits(existingAlpha * clamped)}`
  }
  return `${rgb}${alphaDigits(clamped)}`
}

export const Veil = {
  whisper: 0.05,
  soft: 0.1,
  tint: 0.14,
  edge: 0.16,
  line: 0.2,
  edgeStrong: 0.28,
  hairline: 0.4,
  rule: 0.45,
  film: 0.5,
  scrim: 0.6,
  backdrop: 0.72,
} as const
