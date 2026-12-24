import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingCart, X } from 'lucide-react'
import { navItems } from '../lib/site'
import { useCart } from '../lib/cart'
import './Navbar.css'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchButtonRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { count } = useCart()

  // Close the menus whenever the page changes.
  useEffect(() => {
    setOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!searchOpen && !open) return undefined
    function onKey(event) {
      if (event.key !== 'Escape') return
      if (searchOpen) {
        setSearchOpen(false)
        searchButtonRef.current?.focus()
      }
      setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchOpen, open])

  function submitSearch(event) {
    event.preventDefault()
    const query = searchQuery.trim()
    setSearchOpen(false)
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop')
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="Humenera home">
          <img src="/brand/humenera-mark-96.webp" alt="" width="34" height="34" />
          <span className="brand-name">Humenera</span>
        </Link>

        <nav id="primary-navigation" className={open ? 'main-nav open' : 'main-nav'} aria-label="Primary navigation">
          {navItems.map(([label, path]) => (
            <NavLink key={path} to={path}>{label}</NavLink>
          ))}
          <Link className="nav-cta" to="/quote">Get a quote</Link>
        </nav>

        <div className="nav-tools">
          <button
            ref={searchButtonRef}
            type="button"
            className="nav-tool"
            aria-label="Search services"
            aria-expanded={searchOpen}
            aria-controls="site-search"
            onClick={() => setSearchOpen(value => !value)}
          >
            <Search size={19} />
          </button>
          <Link className="nav-tool nav-cart" to="/cart" aria-label={count ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart, empty'}>
            <ShoppingCart size={19} />
            {count > 0 && <span aria-hidden="true">{count > 99 ? '99+' : count}</span>}
          </Link>
          <button
            className="menu-toggle"
            type="button"
            onClick={() => setOpen(value => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="primary-navigation"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {searchOpen && (
          <form id="site-search" className="nav-search-panel" role="search" onSubmit={submitSearch}>
            <Search size={18} aria-hidden="true" />
            <input
              autoFocus
              type="search"
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder="Search services, e.g. logo or hosting"
              aria-label="Search Humenera services"
            />
            <button type="button" aria-label="Close search" onClick={() => { setSearchOpen(false); searchButtonRef.current?.focus() }}>
              <X size={17} />
            </button>
          </form>
        )}
      </div>
    </header>
  )
}
