export type ThemeChoice = 'light' | 'dark' | 'system'

export const THEME_KEY = 'brettt-theme'

const systemQuery = '(prefers-color-scheme: dark)'

export function readTheme(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch {
    /* private mode */
  }
  return 'system'
}

export function applyTheme(choice: ThemeChoice, systemDark?: boolean) {
  const dark =
    choice === 'dark' ||
    (choice === 'system' &&
      (systemDark ?? window.matchMedia(systemQuery).matches))
  const theme = dark ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#141412' : '#f3f3f0')
}

export function saveTheme(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_KEY, choice)
  } catch {
    /* private mode */
  }
  applyTheme(choice)
}
