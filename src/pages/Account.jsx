import { Link } from 'react-router-dom'
import { ArrowUpRight, FileText, LockKeyhole, ShoppingBag } from 'lucide-react'
import './Account.css'

export default function Account() {
  return (
    <main className="account-page">
      <section className="account-hero">
        <div className="container">
          <p>Account</p>
          <h1>Customer accounts are coming soon.</h1>
        </div>
      </section>
      <section className="section account-content">
        <div className="container account-grid">
          <article><span><ShoppingBag size={22} /></span><h2>Place an order</h2><p>Add fixed-price services to your cart and pay securely with PayFast. You&apos;ll get an order reference and a PayFast receipt by email.</p><Link className="account-link" to="/shop">Go to the shop <ArrowUpRight size={15} /></Link></article>
          <article><span><FileText size={22} /></span><h2>Request a quote</h2><p>For larger or custom work, send a quote request. Every request gets a reference so we can follow up quickly.</p><Link className="account-link" to="/quote">Request a quote <ArrowUpRight size={15} /></Link></article>
          <article><span><LockKeyhole size={22} /></span><h2>Questions about an order?</h2><p>Email us with your HUM- reference and we&apos;ll help within two business days.</p><Link className="account-link" to="/contact">Contact Humenera <ArrowUpRight size={15} /></Link></article>
        </div>
      </section>
    </main>
  )
}
