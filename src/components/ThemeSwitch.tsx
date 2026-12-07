import { useEffect, useState } from 'react'
import { THEME_KEY, applyTheme, readTheme, saveTheme, type ThemeChoice } from '../theme'

const choices: { id: ThemeChoice; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
]

export function ThemeSwitch() {
  const [choice, setChoice] = useState<ThemeChoice>(() => readTheme())

  useEffect(() => {
    applyTheme(choice)
  }, [choice])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => {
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
    <div className="theme-switch" role="group" aria-label="Appearance">
      {choices.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-pressed={choice === item.id}
          onClick={() => {
            saveTheme(item.id)
            setChoice(item.id)
          }}
        >
          {item.id === 'light' ? <SunIcon /> : null}
          {item.id === 'dark' ? <MoonIcon /> : null}
          {item.id === 'system' ? <SystemIcon /> : null}
        </button>
      ))}
    </div>
  )
}

function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

function SystemIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  )
}
