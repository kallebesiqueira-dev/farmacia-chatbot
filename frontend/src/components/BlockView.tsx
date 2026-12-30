import { ArrowUpRight, Check, Clock, HeartHandshake, MapPin, Phone, Siren, Stethoscope, Store } from 'lucide-react'
import type { Block } from '../engine/types'
import { usePrefs } from '../lib/prefs'
import { PharmacistCard } from './PharmacistCard'
import { ProductRow } from './ProductRow'

export function BlockView({ block }: { block: Block }) {
  const { t } = usePrefs()
  switch (block.type) {
    case 'text':
      return <p className="bubble">{block.text}</p>
    case 'signs':
      return (
        <div className="signs">
          {block.groups.map((group) => (
            <section key={group.tone} data-tone={group.tone}>
              <h3>{group.tone === 'urgent' ? <Siren aria-hidden /> : <Stethoscope aria-hidden />}{group.title}</h3>
              <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          ))}
        </div>
      )
    case 'list':
      return <section className="panel"><h3>{block.title}</h3><ul className="ticks">{block.items.map((item) => <li key={item}><Check aria-hidden />{item}</li>)}</ul></section>
    case 'products':
      return <section className="panel"><h3>{block.title}</h3><ul className="products">{block.items.map((item) => <ProductRow key={item.id} product={item} />)}</ul><p className="small">{block.note}</p></section>
    case 'emergency': {
      const Icon = block.tone === 'care' ? HeartHandshake : Siren
      return (
        <section className="alert" data-tone={block.tone}>
          <h3><Icon aria-hidden />{block.title}</h3>
          <p>{block.text}</p>
          <div>{block.calls.map((call) => <a key={call.number} className="btn" href={`tel:${call.number}`}><Phone aria-hidden />{t.chat.call(call.label)}</a>)}</div>
        </section>
      )
    }
    case 'notice': {
      const Icon = block.tone === 'doctor' ? Stethoscope : Store
      return <section className="notice"><h3><Icon aria-hidden />{block.title}</h3><p>{block.text}</p></section>
    }
    case 'hours':
      return (
        <section className="panel">
          <h3><Clock aria-hidden />{block.title}</h3>
          <p className="status" data-open={block.open}>{block.status}</p>
          <dl className="rows">{block.days.map((day) => <div key={day.day} data-today={day.today || undefined}><dt>{day.day}</dt><dd>{day.hours}</dd></div>)}</dl>
          <p className="small">{block.note}</p>
        </section>
      )
    case 'contacts':
      return <section className="panel"><h3><MapPin aria-hidden />{block.name}</h3><dl className="rows"><div><dt>{t.pharmacy.address}</dt><dd>{block.address}</dd></div><div><dt>{t.pharmacy.email}</dt><dd>{block.email}</dd></div></dl><p className="small">{block.text}</p></section>
    case 'card':
      return <PharmacistCard block={block} />
    case 'sources':
      return (
        <p className="sources">{t.chat.source}{block.urls.map((url) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">{url.split('/').at(-2)?.replaceAll('-', ' ')}<ArrowUpRight aria-hidden /></a>
        ))}</p>
      )
  }
}
