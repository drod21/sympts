import { fillMaxWidth, semantics, weight } from '@expo/ui/jetpack-compose/modifiers';
import {
		accessibilityAddTraits,
		accessibilityElement,
		fixedSize,
		frame,
		accessibilityHint as iosHint,
		accessibilityLabel as iosLabel,
		accessibilityValue as iosValue,
		type ModifierConfig,
} from '@expo/ui/swift-ui/modifiers';
import { Platform } from 'react-native';

import { FILL } from '../layout/layout';

export interface NativeAccessibilityOptions {
  label?: string
  hint?: string
  value?: string
  selected?: boolean
}

export function nativeAccessibilityModifiers(options: NativeAccessibilityOptions): ModifierConfig[] | undefined {
  if (Platform.OS === 'ios') {
    const mods: ModifierConfig[] = []
    if (options.label) mods.push(iosLabel(options.label))
    if (options.hint) mods.push(iosHint(options.hint))
    if (options.value) mods.push(iosValue(options.value))
    if (options.selected) mods.push(accessibilityAddTraits(['isSelected']))
    return mods.length > 0 ? mods : undefined
  }
  if (Platform.OS === 'android') {
    if (!options.label) return undefined
    return [semantics({ contentDescription: options.label })]
  }
  return undefined
}

export function nativeCardModifiers(label?: string, extra?: ModifierConfig[]): ModifierConfig[] | undefined {
  const base: ModifierConfig[] = []
  if (Platform.OS === 'ios') {
    base.push(fixedSize({ horizontal: false, vertical: true }))
    if (label) base.push(iosLabel(label))
  } else if (Platform.OS === 'android') {
    if (label) base.push(semantics({ contentDescription: label }))
  }
  const merged = extra ? [...base, ...extra] : base
  return merged.length > 0 ? merged : undefined
}

export function nativeGroupedLabelModifiers(label: string) {
  if (Platform.OS === 'ios') return [accessibilityElement('ignore'), iosLabel(label)]
  return nativeAccessibilityModifiers({ label })
}

export function nativeFillLeadingModifiers(label?: string): ModifierConfig[] | undefined {
  if (Platform.OS === 'ios') {
    return [frame({ maxWidth: FILL, alignment: 'leading' }), ...(label ? [iosLabel(label)] : [])]
  }
  if (Platform.OS === 'android') {
    return [fillMaxWidth(), ...(label ? [semantics({ contentDescription: label })] : [])]
  }
  return undefined
}

export function nativeRowEqualShareModifiers(): ModifierConfig[] | undefined {
  if (Platform.OS === 'ios') return [frame({ maxWidth: FILL, alignment: 'leading' })]
  if (Platform.OS === 'android') return [weight(1)]
  return undefined
}
