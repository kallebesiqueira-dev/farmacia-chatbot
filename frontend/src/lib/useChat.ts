import { useCallback, useRef, useState } from 'react'
import { reply } from '../engine/engine'
import type { Lang, Option, Reply } from '../engine/types'
import { ask } from './api'

export type Message = { id: number; from: 'person'; text: string } | { id: number; from: 'bot'; reply: Reply }

const PAUSE = 420 // Long enough to notice that an answer is coming.
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const hello = (lang: Lang): Message => ({ id: 0, from: 'bot', reply: reply({ message: '', lang, choice: 'greeting' }) })

export function useChat(lang: Lang, example?: string) {
  const first = useCallback((): Message[] => example
    ? [{ id: 0, from: 'person', text: example }, { id: 1, from: 'bot', reply: reply({ message: example, lang }) }]
    : [hello(lang)], [lang, example])
  const [messages, setMessages] = useState<Message[]>(first)
  const [busy, setBusy] = useState(false)
  const [startedIn, setStartedIn] = useState(lang)
  const turn = useRef(0)
  const nextId = useRef(10)

  // Changing language before writing anything changes the first message too.
  const untouched = messages.every((message) => message.id < 10)
  if (lang !== startedIn && untouched && !busy) {
    setStartedIn(lang)
    setMessages(first())
  }

  const send = async (text: string, choice?: string) => {
    if (busy) return
    const current = ++turn.current
    const last = messages.findLast((message) => message.from === 'bot')
    setMessages((all) => [...all, { id: nextId.current++, from: 'person', text }])
    setBusy(true)
    const [answer] = await Promise.all([ask({ message: choice ? '' : text, choice, lang, state: last?.reply.state ?? null }), wait(PAUSE)])
    if (turn.current !== current) return // Started over in the meantime.
    setMessages((all) => [...all, { id: nextId.current++, from: 'bot', reply: answer }])
    setBusy(false)
  }

  return {
    messages, busy,
    write: (text: string) => send(text),
    tap: (option: Option) => send(option.label, option.id),
    restart: () => { turn.current++; setBusy(false); setStartedIn(lang); setMessages([hello(lang)]) },
  }
}
export type ChatSession = ReturnType<typeof useChat>
