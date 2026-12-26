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

const PENDING_KEY = 'humenera-pending-orders'
const PENDING_MAX_AGE = 7 * 24 * 60 * 60 * 1000

function readPending() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PENDING_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/** Remembers which items an order paid for, keyed by its reference. */
export function rememberPendingOrder(reference, items) {
  try {
    const now = Date.now()
    const pending = Object.fromEntries(
      Object.entries(readPending()).filter(([, entry]) => now - (entry?.at || 0) < PENDING_MAX_AGE).slice(-9),
    )
    pending[reference] = { at: now, items: items.map(({ id, qty }) => ({ id, qty })) }
    window.localStorage.setItem(PENDING_KEY, JSON.stringify(pending))
  } catch {
    // Not essential: without it the cart is simply left as it is.
  }
}

/** Returns and forgets the items remembered for an order reference. */
export function takePendingOrder(reference) {
  try {
    const pending = readPending()
    const entry = pending[reference]
    if (!entry) return null
    delete pending[reference]
    window.localStorage.setItem(PENDING_KEY, JSON.stringify(pending))
    return Array.isArray(entry.items) ? entry.items : null
  } catch {
    return null
  }
}

export function CartProvider({ children }) {
  // Starts empty on the server and on first paint; the stored cart loads
  // straight after, so prerendered HTML and the browser never disagree.
  const [lines, setLines] = useState([])
  const [loaded, setLoaded] = useState(false)

  // Called by <RestoreCart />.
  const restore = useCallback(() => {
    setLines(readStoredLines())
    setLoaded(true)
  }, [])

  useEffect(() => {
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

  // Takes exactly the purchased quantities out of the cart, leaving anything
  // added afterwards (for example in another tab) where it is.
  const removePurchased = useCallback(items => {
    const bought = new Map((Array.isArray(items) ? items : []).map(item => [item.id, Math.max(0, Math.floor(Number(item.qty)) || 0)]))
    setLines(current => current.flatMap(line => {
      const qty = bought.get(line.id)
      if (!qty) return [line]
      const left = line.qty - qty
      return left > 0 ? [{ ...line, qty: left }] : []
    }))
  }, [])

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
      removePurchased,
      restore,
    }
  }, [lines, loaded, add, setQty, remove, clear, removePurchased, restore])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/**
 * Loads the saved cart. Render it inside the same <Suspense> as the page: its
 * effect then runs only after React has attached to the prerendered page.
 * Loading any earlier changes the cart mid-way, and React would throw the
 * prerendered page away and redraw it.
 */
export function RestoreCart() {
  const { restore } = useCart()
  useEffect(() => restore(), [restore])
  return null
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
