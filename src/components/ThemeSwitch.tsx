import { useEffect, useState } from 'react'
import { THEME_KEY, applyTheme, readTheme, saveTheme, type ThemeChoice } from '../theme'

const systemQuery = '(prefers-color-scheme: dark)'

function systemIsDark() {
  return window.matchMedia(systemQuery).matches
}

function isDark(choice: ThemeChoice, systemDark: boolean) {
  return choice === 'dark' || (choice === 'system' && systemDark)
}

export function ThemeSwitch() {
  const [choice, setChoice] = useState<ThemeChoice>(() => readTheme())
  const [systemDark, setSystemDark] = useState(systemIsDark)

  const dark = isDark(choice, systemDark)

  useEffect(() => {
    applyTheme(choice, systemDark)
  }, [choice, systemDark])

  useEffect(() => {
    const media = window.matchMedia(systemQuery)
    const onChange = (event: MediaQueryListEvent) => {
      setSystemDark(event.matches)
      if (readTheme() === 'system') applyTheme('system', event.matches)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_KEY) return
      const next = readTheme()
      setChoice(next)
      applyTheme(next)
    }
    media.addEventListener('change', onChange)
    window.addEventListener('storage', onStorage)
    return () => {
      media.removeEventListener('change', onChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => {
        const next = dark ? 'light' : 'dark'
        saveTheme(next)
        setChoice(next)
      }}
    >
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z" />
      </svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
      </svg>
    </button>
  )
}
