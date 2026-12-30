import knowledge from '../../../shared/knowledge.json'
import type { Lang } from './types'

/** Lowercase, no accents, no punctuation, one space between words. */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const cache = new Map<string, RegExp>()

/**
 * Whole words only: "hi" never matches "chiusa".
 * "word*" accepts any ending, "~" up to three words in between, "#" a number from 4 up.
 */
function pattern(keyword: string): RegExp {
  let regex = cache.get(keyword)
  if (!regex) {
    const source = keyword.split(' ').map((word) => {
      if (word === '~') return '(?: [a-z0-9]+){0,3}'
      if (word === '#') return ' (?:[4-9]|[0-9]{2,})'
      return ` ${normalise(word)}${word.endsWith('*') ? '[a-z0-9]*' : ''}`
    })
    regex = new RegExp(`${source.join('')}(?= )`)
    cache.set(keyword, regex)
  }
  return regex
}

/** Position of the first keyword found, or -1. */
export function find(text: string, keywords: string[]): number {
  const padded = ` ${text} `
  let first = -1
  for (const keyword of keywords) {
    const match = pattern(keyword).exec(padded)
    if (match && (first < 0 || match.index < first)) first = match.index
  }
  return first
}

export const has = (text: string, keywords: string[]) => find(text, keywords) >= 0

/** Counts words typical of each language; a tie keeps the language of the interface. */
export function detectLanguage(text: string, fallback: Lang): Lang {
  const words = text.split(' ')
  const count = (lang: Lang) => words.filter((word) => knowledge.words[lang].includes(word)).length
  const it = count('it')
  const en = count('en')
  return it === en ? fallback : it > en ? 'it' : 'en'
}
