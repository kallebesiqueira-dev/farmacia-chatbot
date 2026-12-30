import knowledge from '../../../shared/knowledge.json'
import { hoursBlock } from './hours'
import { detectLanguage, find, has, normalise } from './text'
import type { Block, CatalogueItem, Lang, Local, Option, Product, Reply, Request, Row, State, Step } from './types'

/*
 * The same rules live in backend/chatbot/engine.py.
 * shared/cases.json is run against both, so they cannot drift apart.
 */

interface Topic {
  label: Local
  keywords: string[]
  urgent: Local<string[]>
  doctor: Local<string[]>
  tips: Local<string[]>
  sources: string[]
}

const topics = knowledge.topics as Record<string, Topic>
const { text, options: optionLabels, answers, intents } = knowledge
export const catalogue = knowledge.products as CatalogueItem[]

const MAX_TOPICS = 3
const MAX_PRODUCTS = 4

type OptionId = keyof typeof optionLabels
const option = (id: OptionId, lang: Lang): Option => ({ id, label: optionLabels[id][lang] })
const topicOption = (id: string, lang: Lang): Option => ({ id: `topic:${id}`, label: topics[id].label[lang] })
const say = (key: 'greeting' | 'thanks' | 'fallback' | 'again' | 'askSigns' | 'askWho' | 'askMeds' | 'selfcareText' | 'productFound' | 'productsAsk' | 'pharmacistCall', lang: Lang): Block =>
  ({ type: 'text', text: text[key][lang] })

export const starters = (lang: Lang): Option[] =>
  [topicOption('headache', lang), topicOption('cold', lang), topicOption('stomach', lang), option('hours', lang), option('products', lang)]

const unique = (items: string[]) => [...new Set(items)]
const gather = (ids: string[], field: 'urgent' | 'doctor' | 'tips', lang: Lang) => unique(ids.flatMap((id) => topics[id][field][lang]))

export function toProduct(item: CatalogueItem, lang: Lang): Product {
  const { id, category, price, stock, prescription } = item
  return { id, name: item.name[lang], category, price, stock, prescription, note: item.note[lang] }
}

const productsBlock = (items: CatalogueItem[], lang: Lang): Block => ({
  type: 'products', title: text.productsTitle[lang], items: items.slice(0, MAX_PRODUCTS).map((item) => toProduct(item, lang)), note: text.productsNote[lang],
})

function matchTopics(message: string): string[] {
  return Object.keys(topics)
    .map((id) => ({ id, at: find(message, topics[id].keywords) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_TOPICS)
    .map(({ id }) => id)
}

/** Only what was actually asked goes on the card. */
function card(ids: string[], lang: Lang, known: { signs?: string; who?: string; meds?: string }): Block {
  const [first, ...rest] = ids.map((id) => topics[id].label[lang])
  const rows: Row[] = [{ label: text.cardProblem[lang], value: first ?? text.notCovered[lang] }]
  if (rest.length) rows.push({ label: text.cardAlso[lang], value: rest.join(', ') })
  const missing = text.notAsked[lang]
  rows.push(
    { label: text.cardSigns[lang], value: known.signs ?? missing },
    { label: text.cardWho[lang], value: known.who ?? missing },
    { label: text.cardMeds[lang], value: known.meds ?? missing },
  )
  return { type: 'card', title: text.cardTitle[lang], rows }
}

const done = (lang: Lang, intent: string, blocks: Block[], options: Option[] = []): Reply => ({ lang, intent, blocks, options, state: null })

function ask(ids: string[], step: Step, lang: Lang, lead: Block[] = []): Reply {
  const state: State = { topics: ids, step, lang }
  if (step === 'signs') {
    const urgent = gather(ids, 'urgent', lang)
    const groups = [
      { tone: 'urgent' as const, title: text.urgentGroup[lang], items: urgent },
      { tone: 'doctor' as const, title: text.doctorGroup[lang], items: gather(ids, 'doctor', lang) },
    ].filter((group) => group.items.length)
    const options = [...(urgent.length ? [option('urgent', lang)] : []), option('doctor', lang), option('none', lang)]
    return { lang, intent: 'triage', blocks: [...lead, say('askSigns', lang), { type: 'signs', groups }], options, state }
  }
  if (step === 'who') {
    return { lang, intent: 'triage', blocks: [...lead, say('askWho', lang)], options: [option('adult', lang), option('child', lang), option('pregnant', lang)], state }
  }
  return { lang, intent: 'triage', blocks: [...lead, say('askMeds', lang)], options: [option('yes', lang), option('no', lang)], state }
}

/** Turns a tap, or a typed answer, into one of the options of the current step. */
function readAnswer(step: Step, message: string, items: CatalogueItem[], choice?: string): string | null {
  const allowed: Record<Step, string[]> = { signs: ['urgent', 'doctor', 'none'], who: ['adult', 'child', 'pregnant'], meds: ['yes', 'no'] }
  if (choice) return allowed[step].includes(choice) ? choice : null

  // "No, but my neck is stiff" is not a no: the whole message has to say it.
  const no = answers.no.includes(message)
  if (step === 'signs') return no ? 'none' : null
  if (step === 'who') return (['pregnant', 'child', 'adult'] as const).find((id) => has(message, answers[id])) ?? null
  if (no) return 'no'
  return has(message, answers.yes) || items.some((item) => has(message, item.aliases)) ? 'yes' : null
}

function advance(state: State, answer: string, items: CatalogueItem[]): Reply {
  const { topics: ids, lang } = state
  const label = (id: OptionId) => optionLabels[id][lang]

  if (answer === 'urgent') {
    return done(lang, 'urgent', [{ type: 'emergency', tone: 'urgent', title: text.urgentTitle[lang], text: text.urgentText[lang], calls: knowledge.emergency.calls }])
  }
  if (answer === 'doctor') {
    return done(lang, 'doctor', [
      { type: 'notice', tone: 'doctor', title: text.doctorTitle[lang], text: text.doctorText[lang] },
      card(ids, lang, { signs: label('doctor') }),
    ])
  }
  if (answer === 'none') return ask(ids, 'who', lang)
  if (answer === 'adult') return ask(ids, 'meds', lang)

  const notice: Block = { type: 'notice', tone: 'pharmacist', title: text.pharmacistTitle[lang], text: text.pharmacistText[lang] }
  if (answer === 'child' || answer === 'pregnant') {
    return done(lang, 'pharmacist', [notice, card(ids, lang, { signs: label('none'), who: label(answer) })])
  }
  if (answer === 'yes') {
    return done(lang, 'pharmacist', [notice, card(ids, lang, { signs: label('none'), who: label('adult'), meds: label('yes') })])
  }

  const suggested = items.filter((item) => !item.prescription && item.stock > 0 && item.topics.some((id) => ids.includes(id)) && !item.avoid.some((id) => ids.includes(id)))
  const blocks: Block[] = [say('selfcareText', lang), { type: 'list', title: text.tipsTitle[lang], items: gather(ids, 'tips', lang) }]
  if (suggested.length) blocks.push(productsBlock(suggested, lang))
  blocks.push(card(ids, lang, { signs: label('none'), who: label('adult'), meds: label('no') }), { type: 'sources', urls: unique(ids.flatMap((id) => topics[id].sources)) })
  return done(lang, 'selfcare', blocks)
}

/** What a message is about, once emergencies are ruled out. Null means "not understood". */
function understand(message: string, choice: string | undefined, lang: Lang, items: CatalogueItem[], now: Date): Reply | null {
  const wants = (id: keyof typeof intents) => choice === id || (!choice && has(message, intents[id]))

  if (!choice && has(message, knowledge.prescription.keywords)) {
    const found = items.filter((item) => item.prescription && has(message, item.aliases))
    return done(lang, 'prescription', [{ type: 'text', text: knowledge.prescription.text[lang] }, ...(found.length ? [productsBlock(found, lang)] : [])])
  }

  const chosen = choice?.startsWith('topic:') ? choice.slice(6) : ''
  const ids = Object.hasOwn(topics, chosen) ? [chosen] : choice ? [] : matchTopics(message)
  if (ids.length) return ask(ids, 'signs', lang)

  const found = choice ? [] : items.filter((item) => has(message, item.aliases))
  const productBlocks = (): Block[] => [
    productsBlock(found, lang),
    ...(found.some((item) => item.prescription) ? [{ type: 'text' as const, text: text.rxNote[lang] }] : []),
  ]
  if (!choice && has(message, knowledge.dosage.keywords) && !wants('services')) {
    return done(lang, 'dosage', [{ type: 'text', text: knowledge.dosage.text[lang] }, ...(found.length ? productBlocks() : [])])
  }
  if (found.length) return done(lang, 'product', [say('productFound', lang), ...productBlocks()])

  if (wants('hours')) return done(lang, 'hours', [hoursBlock(lang, now)])
  if (wants('services')) return done(lang, 'services', [{ type: 'list', title: text.servicesTitle[lang], items: knowledge.pharmacy.services[lang] }])
  if (wants('contacts')) {
    const { name, address, email } = knowledge.pharmacy
    return done(lang, 'contacts', [{ type: 'contacts', name, address: address[lang], email, text: text.contactsText[lang] }])
  }
  if (wants('pharmacist')) return done(lang, 'pharmacist', [say('pharmacistCall', lang), card([], lang, {})], starters(lang).slice(0, 3))
  if (wants('products')) return done(lang, 'products', [say('productsAsk', lang)])
  if (wants('thanks')) return done(lang, 'thanks', [say('thanks', lang)])
  if (wants('greeting')) return done(lang, 'greeting', [say('greeting', lang)], starters(lang))
  return null
}

const validState = (state?: State | null): State | null =>
  state && ['signs', 'who', 'meds'].includes(state.step) && Array.isArray(state.topics) && state.topics.length > 0
    && state.topics.length <= MAX_TOPICS && state.topics.every((id) => Object.hasOwn(topics, id)) ? state : null

export function reply(request: Request, items: CatalogueItem[] = catalogue, now: Date = new Date()): Reply {
  const message = normalise(request.message)
  const state = validState(request.state)
  const { choice } = request
  const lang = choice ? (state?.lang ?? request.lang) : detectLanguage(message, state?.lang ?? request.lang)

  // 1. Danger always wins, whatever was being asked.
  if (!choice) {
    for (const [intent, tone] of [['crisis', 'care'], ['emergency', 'urgent']] as const) {
      const rule = knowledge[intent]
      if (has(message, rule.keywords)) {
        return done(lang, intent, [{ type: 'emergency', tone, title: rule.title[lang], text: rule.text[lang], calls: rule.calls }])
      }
    }
  }

  // 2. An answer to the question in progress.
  if (state) {
    const current = { ...state, lang }
    const answer = readAnswer(state.step, message, items, choice)
    if (answer) return advance(current, answer, items)
    // "I also have a fever" adds to the problem and asks for the signs again.
    const added = choice ? [] : matchTopics(message)
    if (added.length) return ask(unique([...state.topics, ...added]).slice(-MAX_TOPICS), 'signs', lang)
    return understand(message, choice, lang, items, now) ?? ask(state.topics, state.step, lang, [say('again', lang)])
  }

  // 3. A new subject.
  return understand(message, choice, lang, items, now)
    ?? done(lang, 'fallback', [say('fallback', lang)], [...starters(lang), option('pharmacist', lang)])
}
