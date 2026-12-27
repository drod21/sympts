export const Space = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  '2xl': 14,
  '3xl': 16,
  '4xl': 18,
  '5xl': 20,
  '6xl': 24,
  '7xl': 28,
  '8xl': 32,
} as const

export const SpaceWide = {
  '9xl': 40,
  '10xl': 48,
  '11xl': 64,
  '12xl': 80,
  '13xl': 112,
} as const

export const Radius = {
  xxs: 2,
  xs: 2,
  tight: 4,
  sm: 4,
  snug: 8,
  md: 8,
  wide: 8,
  lg: 8,
  xl: 12,
  xxl: 12,
  round: 999,
} as const

export const BorderWidth = {
  thin: 1,
  focus: 2,
} as const

export const Opacity = {
  disabled: 0.45,
  image: 0.82,
  pressed: 0.72,
} as const

export const IconSize = {
  sm: 16,
  md: 20,
  lg: 22,
} as const

export const Layout = {
  measure: 62,
  measureNarrow: 40,
  container: {
    narrow: 720,
    content: 1200,
    wide: 1320,
  },
} as const

export const Target = {
  native: {
    xs: 24,
    sm: 36,
    md: 40,
    lg: 44,
    material: 48,
    fab: 56,
  },
  web: {
    pointer: 32,
    touch: 44,
  },
} as const
