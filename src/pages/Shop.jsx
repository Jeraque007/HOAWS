import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Search, ShoppingCart } from 'lucide-react'
import AddToCartButton from '../components/AddToCartButton'
import { useCart } from '../lib/cart'
import { categories, formatUsd, getProduct, packageProducts, priceLabel, serviceProducts, tier1, tier1ProductIds } from '../lib/pricing'
import './Shop.css'

const ALL = 'all'

function matches(product, query) {
  if (!query) return true
  return `${product.name} ${product.description} ${product.note}`.toLowerCase().includes(query)
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const activeCategory = searchParams.get('c') || ALL
  const { count, priced } = useCart()

  function updateParams(next) {
    const params = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== ALL) params.set(key, value)
      else params.delete(key)
    }
    setSearchParams(params, { replace: true, preventScrollReset: true })
  }

  const needle = query.trim().toLowerCase()
  const groups = useMemo(() => categories
    .filter(category => activeCategory === ALL || category.id === activeCategory)
    .map(category => ({
      ...category,
      products: serviceProducts.filter(p => p.category === category.id && matches(p, needle)),
    }))
    .filter(group => group.products.length), [activeCategory, needle])

  const resultCount = groups.reduce((sum, group) => sum + group.products.length, 0)
  const tierProducts = tier1ProductIds.map(getProduct)

  return (
    <main className="shop-page">
      <section className="hm-hero shop-hero">
        <div className="container">
          <p className="hm-kicker">Humenera Shop</p>
          <h1>Everything your business needs, <em>priced upfront.</em></h1>
          <p className="hm-hero-lead">
            Add fixed-price services to your cart and pay securely with PayFast. Work marked
            &ldquo;from&rdquo; is scoped first: add it and send us a quote request.
          </p>
          <p className="shop-currency-note">All prices are in US dollars. Card payments are charged in rand at the exchange rate shown at checkout.</p>
        </div>
      </section>

      <section className="shop-starters" aria-labelledby="starter-heading">
        <div className="container">
          <h2 id="starter-heading" className="hm-section-title">Start here</h2>
          <p className="hm-muted shop-intro">No domain? No problem. Tier 1 puts you online on <strong>yourbusiness.humenera.com</strong>.</p>
          <div className="shop-starter-grid">
            {tierProducts.map(product => (
              <article className="hm-card shop-starter-card shop-starter-tier" key={product.id}>
                <p className="shop-badge">{product.commitmentMonths ? 'Best value' : 'No commitment'}</p>
                <h3>{product.name}</h3>
                <p className="shop-price">{priceLabel(product)}</p>
                <p className="shop-card-copy">{product.description}</p>
                <ul>{tier1.includes.slice(0, 3).map(item => <li key={item}>{item}</li>)}</ul>
                <AddToCartButton id={product.id} />
              </article>
            ))}
            {packageProducts.map(product => (
              <article className="hm-card shop-starter-card" key={product.id}>
                <h3>{product.name}</h3>
                <p className="shop-price">{priceLabel(product)}</p>
                <p className="shop-card-copy">{product.description}.</p>
                <ul>{product.includes.slice(0, 4).map(item => <li key={item}>{item}</li>)}</ul>
                <AddToCartButton id={product.id} />
              </article>
            ))}
          </div>
          <p className="shop-small">Packages exclude hosting. Pair them with Tier 1 or website hosting under Monthly services. <Link to="/pricing">Compare packages</Link></p>
        </div>
      </section>

      <section className="shop-catalogue" aria-labelledby="catalogue-heading">
        <div className="container">
          <div className="shop-toolbar">
            <h2 id="catalogue-heading" className="hm-section-title">All services</h2>
            <label className="shop-search">
              <Search size={18} aria-hidden="true" />
              <span className="visually-hidden">Search services</span>
              <input
                type="search"
                value={query}
                onChange={event => updateParams({ q: event.target.value })}
                placeholder="Search, e.g. logo, hosting, social posts"
              />
            </label>
          </div>

          <div className="shop-filters" role="group" aria-label="Filter by category">
            <button type="button" aria-pressed={activeCategory === ALL} onClick={() => updateParams({ c: ALL })}>All</button>
            {categories.map(category => (
              <button
                type="button"
                key={category.id}
                aria-pressed={activeCategory === category.id}
                onClick={() => updateParams({ c: category.id })}
              >
                {category.name}
              </button>
            ))}
          </div>

          <p className="shop-count" aria-live="polite">{resultCount} {resultCount === 1 ? 'service' : 'services'}</p>

          {groups.length ? groups.map(group => (
            <section className="shop-group" key={group.id} aria-labelledby={`group-${group.id}`}>
              <div className="shop-group-head">
                <h3 id={`group-${group.id}`}>{group.name}</h3>
                <p>{group.description}</p>
              </div>
              <div className="shop-grid">
                {group.products.map(product => (
                  <article className="shop-item" key={product.id}>
                    <div>
                      <h4>{product.name}</h4>
                      <p>{product.description}</p>
                    </div>
                    <div className="shop-item-foot">
                      <span className={`shop-item-price${product.purchasable ? '' : ' is-quote'}`}>
                        {priceLabel(product)}
                        {!product.purchasable && <small>Quote needed</small>}
                      </span>
                      <AddToCartButton id={product.id} label={product.purchasable ? 'Add' : 'Add to quote'} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )) : (
            <div className="shop-empty">
              <h3>No services match &ldquo;{query}&rdquo;</h3>
              <p>Try another word, or tell us what you need and we&apos;ll quote it.</p>
              <div>
                <button type="button" className="hm-button-ghost" onClick={() => updateParams({ q: '', c: ALL })}>Clear search</button>
                <Link className="button button-primary" to="/quote">Request a custom quote <ArrowRight size={16} /></Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {count > 0 && (
        <div className="shop-cartbar" role="region" aria-label="Cart summary">
          <div className="container shop-cartbar-inner">
            <span><ShoppingCart size={18} aria-hidden="true" /> {count} {count === 1 ? 'item' : 'items'}
              {priced.buy.length > 0 && <> · <strong>{formatUsd(priced.dueTodayUsd)}</strong> due today</>}
              {priced.quote.length > 0 && <> · {priced.quote.length} to quote</>}
            </span>
            <Link className="button button-primary" to="/cart">View cart <ArrowRight size={16} /></Link>
          </div>
        </div>
      )}
    </main>
  )
}
