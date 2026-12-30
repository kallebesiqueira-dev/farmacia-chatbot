export type Lang = 'it' | 'en'
export type Local<T = string> = Record<Lang, T>
export type Category = 'medicine' | 'wellness' | 'device' | 'care'

/** A product exactly as it is written in shared/knowledge.json. */
export interface CatalogueItem {
  id: string
  name: Local
  category: Category
  price: string
  stock: number
  prescription: boolean
  topics: string[]
  /** Problems this product can make worse. */
  avoid: string[]
  aliases: string[]
  note: Local
}

export interface Product {
  id: string
  name: string
  category: Category
  price: string
  stock: number
  prescription: boolean
  note: string
}

export interface Call { label: string; number: string }
export interface Row { label: string; value: string }

export type Block =
  | { type: 'text'; text: string }
  | { type: 'signs'; groups: { tone: 'urgent' | 'doctor'; title: string; items: string[] }[] }
  | { type: 'list'; title: string; items: string[] }
  | { type: 'products'; title: string; items: Product[]; note: string }
  | { type: 'emergency'; tone: 'urgent' | 'care'; title: string; text: string; calls: Call[] }
  | { type: 'notice'; tone: 'doctor' | 'pharmacist'; title: string; text: string }
  | { type: 'hours'; title: string; open: boolean; status: string; days: { day: string; hours: string; today: boolean }[]; note: string }
  | { type: 'contacts'; name: string; address: string; email: string; text: string }
  | { type: 'sources'; urls: string[] }
  | { type: 'card'; title: string; rows: Row[] }

export interface Option { id: string; label: string }

export type Step = 'signs' | 'who' | 'meds'
export interface State { topics: string[]; step: Step; lang: Lang }

export interface Reply {
  lang: Lang
  intent: string
  blocks: Block[]
  options: Option[]
  state: State | null
}

export interface Request {
  message: string
  lang: Lang
  /** Id of the tapped option, when the person tapped instead of typing. */
  choice?: string
  state?: State | null
}
