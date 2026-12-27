export const REGULAR_WIDTH_BREAKPOINT = 600

export const READABLE_MAX_WIDTH = 672

export const FITTED_SHEET_WIDTH = 540

export const FILL = 100_000

export function isRegularWidth(width: number) {
  return width >= REGULAR_WIDTH_BREAKPOINT
}

export function readableWidth(available: number) {
  return Math.min(available, READABLE_MAX_WIDTH)
}

export function fittedSheetWidth(windowWidth: number) {
  return isRegularWidth(windowWidth) ? Math.min(windowWidth, FITTED_SHEET_WIDTH) : windowWidth
}

export const MATERIAL_SHEET_MAX_WIDTH = 640

export function materialSheetWidth(windowWidth: number) {
  return Math.min(windowWidth, MATERIAL_SHEET_MAX_WIDTH)
}

export function resolveHostWidth(measured: number | null, windowWidth: number) {
  return measured != null && measured > 0 ? measured : windowWidth
}

export function safeHostWidth(outer: number, insets: { left: number; right: number }) {
  return Math.max(0, outer - insets.left - insets.right)
}

export function sideInset(constant: number, inset: number) {
  return Math.max(constant, inset)
}
