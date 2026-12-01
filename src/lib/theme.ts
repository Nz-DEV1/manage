export type ThemePref = 'system' | 'light' | 'dark'
export const THEME_KEY = 'study-hub.theme'

const listeners = new Set<() => void>()
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

let pref: ThemePref = readPref()

export const resolveTheme = (p: ThemePref): 'light' | 'dark' =>
  p === 'system' ? (media().matches ? 'dark' : 'light') : p

function apply() {
  document.documentElement.classList.toggle('dark', resolveTheme(pref) === 'dark')
}

export function setThemePref(next: ThemePref) {
  pref = next
  try {
    if (next === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, next)
  } catch {
    /* preference just won't persist */
  }
  apply()
  listeners.forEach((l) => l())
}

/** Snapshot for useSyncExternalStore: "pref|resolved". */
export const getThemeSnapshot = () => `${pref}|${resolveTheme(pref)}`

export function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  const onSystem = () => {
    apply()
    listener()
  }
  media().addEventListener('change', onSystem)
  return () => {
    listeners.delete(listener)
    media().removeEventListener('change', onSystem)
  }
}

export function initTheme() {
  apply()
}
