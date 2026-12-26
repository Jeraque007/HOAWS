import { Check, FileText, ShoppingCart } from 'lucide-react'
import { useCart } from '../lib/cart'
import { getProduct } from '../lib/pricing'

/**
 * "Add to cart" for fixed-price items, "Add to quote" for "From" prices. Both
 * land in the same cart; the cart page pays for the first kind and sends the
 * second kind as a quote request.
 */
export default function AddToCartButton({ id, label, className = '' }) {
  const { add, has, remove } = useCart()
  const product = getProduct(id)
  if (!product) return null

  const added = has(id)
  const quoteOnly = !product.purchasable
  const idleLabel = label || (quoteOnly ? 'Add to quote' : 'Add to cart')

  return (
    <button
      type="button"
      className={`hm-add-button${quoteOnly ? ' is-quote' : ''}${added ? ' is-added' : ''} ${className}`.trim()}
      onClick={() => (added ? remove(id) : add(id))}
      aria-pressed={added}
      aria-label={added ? `Remove ${product.name} from cart` : `${idleLabel}: ${product.name}`}
    >
      {added ? <Check size={16} aria-hidden="true" /> : quoteOnly ? <FileText size={16} aria-hidden="true" /> : <ShoppingCart size={16} aria-hidden="true" />}
      {added ? 'Added' : idleLabel}
    </button>
  )
}
