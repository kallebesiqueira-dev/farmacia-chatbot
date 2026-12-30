import { ArrowUpRight, Check, Moon, Phone, Plus, QrCode, Search, ShieldCheck, Siren, Sun, Volume2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import knowledge from '../../../shared/knowledge.json'
import { Chat } from '../components/Chat'
import { Logo, NeonCross } from '../components/Logo'
import { Qr } from '../components/PharmacistCard'
import { ProductRow } from '../components/ProductRow'
import { hoursBlock } from '../engine/hours'
import { localProducts, usesApi } from '../lib/api'
import { usePrefs } from '../lib/prefs'
import { useChat } from '../lib/useChat'
import { useNow } from '../lib/useNow'

const REPO = 'https://github.com/kallebesiqueira-dev/farmacia-chatbot'

/** Adds data-in when a section enters the screen. Without JavaScript or motion, everything is simply visible. */
function useReveal() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = root.current?.querySelectorAll<HTMLElement>('[data-reveal]') ?? []
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) if (isIntersecting) { target.setAttribute('data-in', ''); observer.unobserve(target) }
    }, { rootMargin: '0px 0px -8% 0px' })
    items.forEach((item) => { if (item.getBoundingClientRect().top > innerHeight) { item.setAttribute('data-wait', ''); observer.observe(item) } })
    return () => observer.disconnect()
  }, [])
  return root
}

export function Landing() {
  const { t, lang, theme, set } = usePrefs()
  const root = useReveal()
  const chat = useChat(lang, t.hero.example)
  const hours = hoursBlock(lang, useNow())
  const topics = Object.values(knowledge.topics).map((topic) => topic.label[lang])
  const shelf = localProducts(lang).filter((item) => ['paracetamolo-500', 'termometro', 'spray-salino'].includes(item.id))
  const f = t.features
  const faq = usesApi ? t.faq.map((item, i) => (i === 2 ? [item[0], t.faqApi] : item)) : t.faq
  const year = new Date().getFullYear()

  return (
    <div className="ld" ref={root}>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="ld-header">
        <div>
          <a href="#/" aria-label="Farmacia AI"><Logo /></a>
          <nav aria-label="Menu"><a href="#inside">{t.nav.inside}</a><a href="#how">{t.nav.how}</a><a href="#faq">{t.nav.faq}</a></nav>
          <div className="ld-tools">
            <button className="lang" onClick={() => set({ lang: lang === 'it' ? 'en' : 'it' })} lang={lang === 'it' ? 'en' : 'it'}>{lang === 'it' ? 'English' : 'Italiano'}</button>
            <button className="icon" onClick={() => set({ theme: theme === 'dark' ? 'light' : 'dark' })} aria-label={theme === 'dark' ? t.theme.light : t.theme.dark}>{theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}</button>
            <a className="open" href="#/app/chat">{t.nav.open}</a>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <a className="pill" href="#/app/pharmacy" data-open={hours.open}><i />{hours.status}</a>
              <h1>{t.hero.lines.map((line) => <span key={line}>{line}</span>)}<mark>{t.hero.mark}</mark></h1>
              <p className="lead">{t.hero.lead[0]} <b>{t.hero.lead[1]}</b> {t.hero.lead[2]}</p>
              <div className="cta">
                <a className="big is-lime" href="#/app/chat">{t.hero.try}<i><ArrowUpRight aria-hidden /></i></a>
                <a className="big is-ghost" href="#how">{t.hero.how}</a>
              </div>
              <ul className="hero-ticks">{t.hero.ticks.map((tick) => <li key={tick}><Check aria-hidden />{tick}</li>)}</ul>
            </div>
            <div className="hero-device">
              <NeonCross open={hours.open} />
              <div className="phone">
                <div className="phone-screen">
                  <div className="phone-bar"><Logo /></div>
                  <Chat chat={chat} />
                </div>
              </div>
              <p className="tag-live">{t.hero.phone}</p>
            </div>
          </div>
        </section>

        <div className="bands" aria-hidden="true">
          {['is-lime', 'is-ink'].map((tone) => (
            <div key={tone} className={`band ${tone}`}><div>{[0, 1, 2, 3].map((copy) => <ul key={copy}>{topics.map((topic) => <li key={topic}>{topic}<Plus /></li>)}</ul>)}</div></div>
          ))}
        </div>

        <section className="wrap statement" data-reveal>
          <p className="statement-line">{t.statement[0]} <em>{t.statement[1]}</em></p>
          <p>{t.statementText}</p>
        </section>

        <section className="wrap" id="inside">
          <h2 data-reveal>{t.insideTitle[0]} <em>{t.insideTitle[1]}</em></h2>
          <div className="bento">
            <article className="tile is-red" data-reveal>
              <span className="tag">{f.emergency.tag}</span><h3>{f.emergency.title}</h3><p>{f.emergency.text}</p>
              <div className="demo-alert"><q>{f.emergency.quote}</q><span><Siren aria-hidden /><b>112</b><Phone aria-hidden /></span></div>
            </article>
            <article className="tile is-lime" data-reveal>
              <span className="tag">{f.card.tag}</span><h3>{f.card.title}</h3><p>{f.card.text}</p>
              <div className="demo-qr"><Qr value={REPO} label={t.footer.code} /><QrCode aria-hidden /></div>
            </article>
            <article className="tile is-white" data-reveal>
              <span className="tag">{f.shelf.tag}</span><h3>{f.shelf.title}</h3><p>{f.shelf.text}</p>
              <div className="demo-shelf"><span><Search aria-hidden />tachipirina</span><ul className="products">{shelf.slice(0, 1).map((item) => <ProductRow key={item.id} product={item} />)}</ul></div>
            </article>
            <article className="tile is-ink" data-reveal>
              <span className="tag">{f.private.tag}</span><h3>{f.private.title}</h3><p>{usesApi ? f.private.api : f.private.text}</p><ShieldCheck className="tile-icon" aria-hidden />
            </article>
            <article className="tile is-sand" data-reveal>
              <span className="tag">{f.access.tag}</span><h3>{f.access.title}</h3><p>{f.access.text}</p>
              <div className="demo-voice" aria-hidden="true"><Volume2 />{[14, 26, 38, 22, 44, 30, 18, 36, 24, 12].map((height, i) => <i key={i} style={{ height, animationDelay: `${i * 0.09}s` }} />)}</div>
            </article>
            <article className="tile is-green" data-reveal>
              <span className="tag">{f.open.tag}</span><h3>{f.open.title}</h3><p>{f.open.text}</p>
              <div className="demo-open"><NeonCross open={hours.open} /><b>{hours.status}</b></div>
            </article>
          </div>
        </section>

        <section className="steps" id="how">
          <div className="wrap">
            <h2 data-reveal>{t.stepsTitle[0]} <em>{t.stepsTitle[1]}</em></h2>
            <ol>{t.steps.map((step, i) => <li key={step.title} data-reveal><b>{i + 1}</b><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
          </div>
        </section>

        <section className="wrap faq" id="faq">
          <h2 data-reveal>{t.faqTitle[0]} <em>{t.faqTitle[1]}</em></h2>
          <div>{faq.map(([question, answer]) => <details key={question}><summary>{question}<Plus aria-hidden /></summary><p>{answer}</p></details>)}</div>
        </section>

        <section className="end">
          <NeonCross open />
          <h2>{t.end.title}</h2><p>{t.end.text}</p>
          <a className="big is-lime" href="#/app/chat">{t.hero.try}<i><ArrowUpRight aria-hidden /></i></a>
        </section>
      </main>

      <footer className="ld-footer"><div className="wrap"><Logo /><p>{t.footer.disclaimer}</p><p><a href={REPO}>{t.footer.code}</a><span>{t.footer.by}, {year}</span></p></div></footer>
    </div>
  )
}
