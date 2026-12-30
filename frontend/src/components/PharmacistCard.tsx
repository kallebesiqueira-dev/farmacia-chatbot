import { Check, Copy as CopyIcon, QrCode, Send, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import type { Block, Row } from '../engine/types'
import { usePrefs } from '../lib/prefs'
import { qrPath } from '../lib/qr'

type CardBlock = Extract<Block, { type: 'card' }>

export function Qr({ value, label }: { value: string; label: string }) {
  const { path, size } = useMemo(() => qrPath(value), [value])
  return (
    <svg className="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" /><path d={path} fill="#06251c" />
    </svg>
  )
}

export const Rows = ({ rows }: { rows: Row[] }) => (
  <dl className="rows">{rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
)

export function PharmacistCard({ block }: { block: CardBlock }) {
  const { t } = usePrefs()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const text = [block.title.toUpperCase(), ...block.rows.map((row) => `${row.label}: ${row.value}`), t.card.footer].join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard not allowed: the card can still be shown */ }
  }

  return (
    <section className="card" aria-label={block.title}>
      <h3>{block.title}</h3>
      <Rows rows={block.rows} />
      <div className="card-actions">
        <button className="btn is-main" onClick={() => { setOpen(true); dialog.current?.showModal() }}><QrCode aria-hidden />{t.card.show}</button>
        {/* No number on purpose: the person picks who receives it. */}
        <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><Send aria-hidden />{t.card.whatsapp}</a>
        <button className="btn" onClick={copy} aria-live="polite">{copied ? <Check aria-hidden /> : <CopyIcon aria-hidden />}{copied ? t.card.copied : t.card.copy}</button>
      </div>
      <dialog ref={dialog} className="sheet" aria-label={block.title} onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        {open && (
          <div className="sheet-body">
            <header><h3>{block.title}</h3><button className="icon" onClick={() => dialog.current?.close()} aria-label={t.card.close}><X aria-hidden /></button></header>
            <Qr value={text} label={t.card.qr} />
            <p className="sheet-hint">{t.card.hint}</p>
            <Rows rows={block.rows} />
            <p className="small">{t.card.footer}</p>
          </div>
        )}
      </dialog>
    </section>
  )
}
