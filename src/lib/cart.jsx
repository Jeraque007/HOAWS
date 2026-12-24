import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getProduct, priceCart } from './pricing'

/**
 * Shopping cart shared by the navbar, shop, pricing, cart and quote pages.
 * Only { id, qty } pairs are stored (in localStorage), so prices always come
 * from the current catalogue and a reload never loses the order.
 */
const STORAGE_KEY = 'humenera-cart-v1'
const CartContext = createContext(null)

function readStoredLines() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter(line => getProduct(line?.id)) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  // Starts empty on the server and on first paint; the stored cart loads
  // straight after, so prerendered HTML and the browser never disagree.
  const [lines, setLines] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLines(readStoredLines())
    setLoaded(true)
    function onStorage(event) {
      if (event.key === STORAGE_KEY) setLines(readStoredLines())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // Private browsing or full storage: the cart still works for this visit.
    }
  }, [lines, loaded])

  const add = useCallback((id, qty = 1) => {
    const product = getProduct(id)
    if (!product) return
    setLines(current => {
      // Only one Tier 1 option at a time: picking one replaces the other.
      let next = product.kind === 'tier1'
        ? current.filter(line => getProduct(line.id)?.kind !== 'tier1')
        : current
      const existing = next.find(line => line.id === id)
      if (existing) {
        next = next.map(line => line.id === id
          ? { ...line, qty: Math.min(product.maxQty, line.qty + qty) }
          : line)
      } else {
        next = [...next, { id, qty: Math.min(product.maxQty, qty) }]
      }
      return next
    })
  }, [])

  const setQty = useCallback((id, qty) => {
    const product = getProduct(id)
    if (!product) return
    const n = Math.max(1, Math.min(product.maxQty, Math.floor(Number(qty)) || 1))
    setLines(current => current.map(line => (line.id === id ? { ...line, qty: n } : line)))
  }, [])

  const remove = useCallback(id => {
    setLines(current => current.filter(line => line.id !== id))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(() => {
    const priced = priceCart(lines)
    return {
      lines,
      priced,
      loaded,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      has: id => lines.some(line => line.id === id),
      add,
      setQty,
      remove,
      clear,
    }
  }, [lines, loaded, add, setQty, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
