import { catalogue, reply, toProduct } from '../engine/engine'
import type { Lang, Product, Reply, Request } from '../engine/types'

const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
export const usesApi = Boolean(API)

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, { ...init, signal: AbortSignal.timeout(7000) })
  if (!response.ok) throw new Error(String(response.status))
  return response.json() as Promise<T>
}

/** Asks the API when there is one. If it is slow or down, the same rules answer from the browser. */
export async function ask(request: Request): Promise<Reply> {
  if (usesApi) {
    try {
      return await call<Reply>('/api/chat/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) })
    } catch { /* answered below */ }
  }
  return reply(request)
}

export const localProducts = (lang: Lang): Product[] => catalogue.map((item) => toProduct(item, lang))

export async function fetchProducts(lang: Lang): Promise<Product[]> {
  return call<Product[]>(`/api/products/?lang=${lang}`)
}
