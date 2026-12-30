import knowledge from '../../../shared/knowledge.json'
import type { Block, Lang } from './types'

const { hours, timezone } = knowledge.pharmacy
const week = hours as [string, string][][]
const text = knowledge.text

/** Weekday (0 = Sunday) and "HH:MM" on the pharmacy's clock, wherever the person is. */
function localTime(now: Date): { day: number; time: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => parts.find((part) => part.type === type)!.value
  return {
    day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')),
    time: `${get('hour')}:${get('minute')}`,
  }
}

export function openingStatus(lang: Lang, now: Date): { open: boolean; status: string } {
  const { day, time } = localTime(now)
  const current = week[day].find(([from, to]) => time >= from && time < to)
  if (current) return { open: true, status: text.openUntil[lang].replace('{time}', current[1]) }

  const later = week[day].find(([from]) => from > time)
  if (later) return { open: false, status: text.opensToday[lang].replace('{time}', later[0]) }

  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = (day + ahead) % 7
    if (week[next].length) {
      const status = text.opensOn[lang].replace('{day}', text.days[lang][next]).replace('{time}', week[next][0][0])
      return { open: false, status }
    }
  }
  return { open: false, status: '' }
}

export function hoursBlock(lang: Lang, now: Date): Extract<Block, { type: 'hours' }> {
  const { day: today } = localTime(now)
  const days = [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    day: text.days[lang][day],
    hours: week[day].map(([from, to]) => `${from} - ${to}`).join(', ') || (lang === 'it' ? 'Chiuso' : 'Closed'),
    today: day === today,
  }))
  return { type: 'hours', title: text.hoursTitle[lang], ...openingStatus(lang, now), days, note: text.hoursNote[lang] }
}
