import { HeartPulse, Leaf, Pill, SunMedium } from 'lucide-react'
import type { Product } from '../engine/types'
import { usePrefs } from '../lib/prefs'

const icons = { medicine: Pill, wellness: Leaf, device: HeartPulse, care: SunMedium }

export function ProductRow({ product }: { product: Product }) {
  const { t, lang } = usePrefs()
  const Icon = icons[product.category]
  const price = new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(Number(product.price))
  return (
    <li className="product">
      <span className="product-icon" data-category={product.category}><Icon aria-hidden /></span>
      <span className="product-text"><b>{product.name}</b><span>{product.note}</span></span>
      <span className="product-side">
        <b>{price}</b>
        <span data-low={product.stock === 0}>{product.prescription ? t.chat.rx : t.chat.stock(product.stock)}</span>
      </span>
    </li>
  )
}
