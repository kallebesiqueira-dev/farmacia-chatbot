import { Accessibility, ArrowLeft, MessageCircle, Pill, RotateCcw, Search, Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BlockView } from '../components/BlockView'
import { Chat } from '../components/Chat'
import { Logo, NeonCross } from '../components/Logo'
import { ProductRow } from '../components/ProductRow'
import { catalogue } from '../engine/engine'
import { hoursBlock } from '../engine/hours'
import { normalise } from '../engine/text'
import type { Category, Product } from '../engine/types'
import { fetchProducts, localProducts, usesApi } from '../lib/api'
import { usePrefs } from '../lib/prefs'
import { useChat } from '../lib/useChat'
import { useNow } from '../lib/useNow'
import knowledge from '../../../shared/knowledge.json'

export type Tab = 'chat' | 'products' | 'pharmacy' | 'settings'
const icons = { chat: MessageCircle, products: Pill, pharmacy: Store, settings: Accessibility }
const aliases = new Map(catalogue.map((item) => [item.id, normalise(item.aliases.join(' '))]))

function Products() {
  const { t, lang } = usePrefs()
  const [remote, setRemote] = useState<{ lang: string; items: Product[] } | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | null>(null)

  useEffect(() => {
    if (!usesApi) return
    let active = true
    fetchProducts(lang).then((items) => { if (active) setRemote({ lang, items }) }, () => { /* the built-in list stays */ })
    return () => { active = false }
  }, [lang])

  const wanted = normalise(query)
  const items = (remote?.lang === lang ? remote.items : localProducts(lang)).filter((item) =>
    (!category || item.category === category) && `${normalise(item.name)} ${aliases.get(item.id) ?? ''}`.includes(wanted))

  return (
    <div className="view">
      <header><h1>{t.products.title}</h1><p>{t.products.text}</p></header>
      <label className="search"><Search aria-hidden /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.products.search} aria-label={t.products.search} /></label>
      <div className="filters">
        <button aria-pressed={!category} onClick={() => setCategory(null)}>{t.products.all}</button>
        {(Object.keys(t.products.categories) as Category[]).map((key) => <button key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{t.products.categories[key]}</button>)}
      </div>
      {items.length
        ? <ul className="products is-grid">{items.map((item) => <ProductRow key={item.id} product={item} />)}</ul>
        : <div className="empty"><p>{t.products.empty}</p><button className="btn" onClick={() => { setQuery(''); setCategory(null) }}>{t.products.clear}</button></div>}
    </div>
  )
}

function Pharmacy() {
  const { t, lang } = usePrefs()
  const hours = hoursBlock(lang, useNow())
  const { address, email, services, name } = knowledge.pharmacy
  return (
    <div className="view">
      <header><h1>{t.pharmacy.title}</h1><p>{t.pharmacy.demo}</p></header>
      <div className="sign"><NeonCross open={hours.open} /><div><b>{name}</b><span>{hours.status}</span></div></div>
      <div className="columns">
        <BlockView block={hours} />
        <div>
          <section className="panel"><h3>{t.pharmacy.services}</h3><ul className="plain">{services[lang].map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className="panel"><dl className="rows"><div><dt>{t.pharmacy.address}</dt><dd>{address[lang]}</dd></div><div><dt>{t.pharmacy.email}</dt><dd>{email}</dd></div></dl></section>
        </div>
      </div>
    </div>
  )
}

function Settings() {
  const { t, lang, theme, large, set } = usePrefs()
  const groups = [
    { label: t.settings.language, items: [{ text: 'Italiano', on: lang === 'it', pick: () => set({ lang: 'it' }) }, { text: 'English', on: lang === 'en', pick: () => set({ lang: 'en' }) }] },
    { label: t.settings.theme, items: [{ text: t.settings.light, on: theme === 'light', pick: () => set({ theme: 'light' }) }, { text: t.settings.dark, on: theme === 'dark', pick: () => set({ theme: 'dark' }) }] },
    { label: t.settings.size, items: [{ text: t.settings.normal, on: !large, pick: () => set({ large: false }) }, { text: t.settings.large, on: large, pick: () => set({ large: true }) }] },
  ]
  return (
    <div className="view">
      <header><h1>{t.settings.title}</h1><p>{t.settings.text}</p></header>
      {groups.map((group) => (
        <fieldset className="switch" key={group.label}>
          <legend>{group.label}</legend>
          <div>{group.items.map((item) => <button key={item.text} aria-pressed={item.on} onClick={item.pick}>{item.text}</button>)}</div>
        </fieldset>
      ))}
    </div>
  )
}

export function AppPage({ tab }: { tab: Tab }) {
  const { t, lang } = usePrefs()
  const chat = useChat(lang)
  const hours = hoursBlock(lang, useNow())
  return (
    <div className="app">
      <aside className="rail">
        <a href="#/" className="rail-logo" aria-label={t.back}><Logo /></a>
        <nav aria-label="App">
          {(Object.keys(icons) as Tab[]).map((key) => {
            const Icon = icons[key]
            return <a key={key} href={`#/app/${key}`} aria-current={tab === key ? 'page' : undefined}><Icon aria-hidden /><span>{t.tabs[key]}</span></a>
          })}
        </nav>
        <a className="rail-status" href="#/app/pharmacy"><NeonCross open={hours.open} /><span>{hours.status}</span></a>
      </aside>
      <main className="stage">
        <div className="bar">
          <a href="#/" className="icon" aria-label={t.back}><ArrowLeft aria-hidden /></a>
          <b>{tab === 'chat' ? t.chat.title : t.tabs[tab]}</b>
          {tab === 'chat' ? <button className="btn" onClick={chat.restart} aria-label={t.chat.restart}><RotateCcw aria-hidden /><span>{t.chat.restart}</span></button> : <i />}
        </div>
        {tab === 'chat' && <><h1 className="sr">{t.chat.title}</h1><Chat chat={chat} /></>}
        {tab === 'products' && <Products />}
        {tab === 'pharmacy' && <Pharmacy />}
        {tab === 'settings' && <Settings />}
      </main>
    </div>
  )
}
