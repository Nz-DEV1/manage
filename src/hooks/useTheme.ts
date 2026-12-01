import { useSyncExternalStore } from 'react'
import { getThemeSnapshot, setThemePref, subscribeTheme, type ThemePref } from '@/lib/theme'

export function useTheme() {
  const snap = useSyncExternalStore(subscribeTheme, getThemeSnapshot)
  const [pref, resolved] = snap.split('|') as [ThemePref, 'light' | 'dark']
  return { pref, resolved, setPref: setThemePref }
}
