import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '../engine/types'
import { copy, type Copy } from './copy'

type Theme = 'light' | 'dark'
interface Stored { lang: Lang; theme: Theme; large: boolean }
interface Prefs extends Stored { t: Copy; set: (change: Partial<Stored>) => void }

const KEY = 'farmacia-ai'
const Context = createContext<Prefs | null>(null)

function load(): Stored {
  const defaults: Stored = {
    lang: navigator.language.toLowerCase().startsWith('it') ? 'it' : 'en',
    theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    large: false,
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Stored>
    return {
      lang: saved.lang === 'it' || saved.lang === 'en' ? saved.lang : defaults.lang,
      theme: saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : defaults.theme,
      large: saved.large === true,
    }
  } catch {
    return defaults
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState(load)

  useEffect(() => {
    const root = document.documentElement
    root.lang = stored.lang
    root.dataset.theme = stored.theme
    root.dataset.size = stored.large ? 'large' : 'normal'
  }, [stored])

  const value = useMemo<Prefs>(() => ({
    ...stored,
    t: copy[stored.lang],
    set: (change) => {
      const next = { ...stored, ...change }
      setStored(next)
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: it just isn't remembered */ }
    },
  }), [stored])

  return <Context value={value}>{children}</Context>
}

export function usePrefs(): Prefs {
  const prefs = useContext(Context)
  if (!prefs) throw new Error('PrefsProvider is missing')
  return prefs
}
