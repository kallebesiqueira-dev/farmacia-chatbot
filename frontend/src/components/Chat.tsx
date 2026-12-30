import { ArrowUp, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { usePrefs } from '../lib/prefs'
import { canSpeak, speak } from '../lib/speech'
import type { ChatSession, Message } from '../lib/useChat'
import { BlockView } from './BlockView'

function BotMessage({ message }: { message: Extract<Message, { from: 'bot' }> }) {
  const { t } = usePrefs()
  const [speaking, setSpeaking] = useState(false)
  const urgent = message.reply.blocks.some((block) => block.type === 'emergency')
  const toggle = () => {
    if (speaking) speechSynthesis.cancel()
    else speak(message.reply, () => setSpeaking(false))
    setSpeaking(!speaking)
  }
  return (
    <article className="msg is-bot" lang={message.reply.lang} role={urgent ? 'alert' : undefined}>
      <span className="sr">{t.chat.bot}</span>
      {message.reply.blocks.map((block, i) => <BlockView key={i} block={block} />)}
      {canSpeak && (
        <button className="listen" onClick={toggle} aria-pressed={speaking}>
          {speaking ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}{speaking ? t.chat.stop : t.chat.listen}
        </button>
      )}
    </article>
  )
}

export function Chat({ chat }: { chat: ChatSession }) {
  const { t } = usePrefs()
  const [text, setText] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const count = useRef(chat.messages.length)
  const last = chat.messages.at(-1)
  const options = !chat.busy && last?.from === 'bot' ? last.reply.options : []

  useEffect(() => () => { if (canSpeak) speechSynthesis.cancel() }, [])

  // Moves the conversation only, never the page around it.
  useLayoutEffect(() => {
    const box = log.current
    if (!box || (count.current === chat.messages.length && !chat.busy)) return
    count.current = chat.messages.length
    const answer = box.querySelector<HTMLElement>('.msg:last-of-type')
    // A long answer is read from its start, not from its end.
    const top = !chat.busy && answer ? answer.offsetTop - 14 : box.scrollHeight
    box.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [chat.messages.length, chat.busy])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const message = text.trim()
    if (!message || chat.busy) return
    setText('')
    void chat.write(message)
  }

  return (
    <div className="chat">
      <div className="log" ref={log} role="log" aria-label={t.chat.log} tabIndex={0}>
        {chat.messages.map((message) => message.from === 'person'
          ? <p className="msg is-person" key={message.id}><span className="sr">{t.chat.you}: </span>{message.text}</p>
          : <BotMessage key={message.id} message={message} />)}
        {chat.busy && <p className="typing" aria-label={t.chat.typing}><i /><i /><i /></p>}
      </div>
      <div className="composer">
        {options.length > 0 && (
          <div className="options">{options.map((option) => <button key={option.id} onClick={() => void chat.tap(option)} data-option={option.id}>{option.label}</button>)}</div>
        )}
        <form onSubmit={submit}>
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={t.chat.placeholder} aria-label={t.chat.placeholder} maxLength={500} enterKeyHint="send" autoComplete="off" />
          <button aria-label={t.chat.send} disabled={!text.trim() || chat.busy}><ArrowUp aria-hidden /></button>
        </form>
        <p>{t.chat.note}</p>
      </div>
    </div>
  )
}
