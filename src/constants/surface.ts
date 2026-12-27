import { Grade, Ink, LightGrade, LightInk } from './grade';

function uiColor(grade: Record<keyof typeof Grade, string>, ink: Record<keyof typeof Ink, string>) {
  return {
    text: ink.full,
    muted: ink.quiet,
    strong: ink.full,
    track: grade.muted,
  } as const
}

export const UiColor = uiColor(Grade, Ink)
export const UiColorLight = uiColor(LightGrade, LightInk)

export const ShadowEdge = {
  nested: 'edge',
  card: 'edge',
  elevated: 'edgeStrong',
  control: 'edgeStrong',
  pressed: 'edge',
} as const satisfies Record<string, keyof typeof Grade>

export const ControlBackground = Grade.muted
