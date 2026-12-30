import type { Block, Reply } from '../engine/types'

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

function words(block: Block): string {
  switch (block.type) {
    case 'text': return block.text
    case 'signs': return block.groups.map((group) => `${group.title}: ${group.items.join('. ')}`).join('. ')
    case 'list': return `${block.title}: ${block.items.join('. ')}`
    case 'products': return `${block.title}: ${block.items.map((item) => item.name).join('. ')}. ${block.note}`
    case 'emergency': return `${block.title}. ${block.text}`
    case 'notice': return `${block.title}. ${block.text}`
    case 'hours': return `${block.status}. ${block.days.map((day) => `${day.day}, ${day.hours}`).join('. ')}`
    case 'contacts': return `${block.name}. ${block.address}. ${block.text}`
    case 'card': return `${block.title}. ${block.rows.map((row) => `${row.label}: ${row.value}`).join('. ')}`
    case 'sources': return ''
  }
}

export function speak(answer: Reply, onEnd: () => void): void {
  speechSynthesis.cancel()
  const text = [...answer.blocks.map(words), ...answer.options.map((option) => option.label)].filter(Boolean).join('. ')
  const speech = new SpeechSynthesisUtterance(text)
  speech.lang = answer.lang === 'it' ? 'it-IT' : 'en-GB'
  speech.rate = 0.95
  speech.onend = onEnd
  speech.onerror = onEnd
  speechSynthesis.speak(speech)
}
