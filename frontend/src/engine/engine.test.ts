import { describe, expect, it } from 'vitest'
import cases from '../../../shared/cases.json'
import { reply, starters } from './engine'
import type { Request } from './types'

describe('shared cases', () => {
  for (const { name, request, now, expect: wanted } of cases) {
    it(name, () => {
      const answer = reply(request as Request, undefined, new Date(now))
      const expected = wanted as { intent: string; lang: string; step?: string; topics?: string[]; contains?: string[]; excludes?: string[] }
      expect(answer.intent).toBe(expected.intent)
      expect(answer.lang).toBe(expected.lang)
      if (expected.step) expect(answer.state?.step).toBe(expected.step)
      if (expected.topics) expect(answer.state?.topics).toEqual(expected.topics)
      const body = JSON.stringify(answer.blocks)
      for (const text of expected.contains ?? []) expect(body).toContain(text)
      for (const text of expected.excludes ?? []) expect(body).not.toContain(text)
    })
  }
})

it('every starter leads somewhere', () => {
  for (const lang of ['it', 'en'] as const) {
    for (const { id } of starters(lang)) expect(reply({ message: '', lang, choice: id }).intent).not.toBe('fallback')
  }
})
