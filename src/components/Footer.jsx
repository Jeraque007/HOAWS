import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Instagram, Youtube } from 'lucide-react'
import { contactEmail, contactPhone, contactPhoneTel, footerNavItems, googleBusiness, legalNavItems, socials } from '../lib/site'
import './Footer.css'

const [instagram, facebook, tiktok, youtube] = socials

export default function Footer() {
  // Starts at the build year so the first render matches the prerendered HTML.
  const [year, setYear] = useState(__BUILD_YEAR__)
  useEffect(() => setYear(new Date().getFullYear()), [])

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="footer-brand" to="/">
            <img src="/brand/humenera-mark-96.webp" alt="" width="36" height="36" loading="lazy" />
            <span>Humenera</span>
          </Link>
          <p className="footer-note">Discover · Connect · Grow</p>
          <p className="footer-blurb">
            Get your business online on a Humenera subdomain, with no domain to buy.
            All prices are in US dollars.
          </p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <p className="footer-heading">Explore</p>
          {footerNavItems.map(([label, path]) => (
            <Link key={path} to={path}>{label}</Link>
          ))}
        </nav>

        <nav className="footer-links" aria-label="Legal">
          <p className="footer-heading">Legal</p>
          {legalNavItems.map(([label, path]) => (
            <Link key={path} to={path}>{label}</Link>
          ))}
        </nav>

        <div className="footer-links">
          <p className="footer-heading">Connect</p>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <a href={contactPhoneTel}>{contactPhone}</a>
          <Link to="/contact">Contact Humenera</Link>
          <div className="socials">
            <a href={instagram.url} aria-label="Humenera on Instagram" target="_blank" rel="noreferrer"><Instagram size={18} /></a>
            <a href={facebook.url} aria-label="Humenera on Facebook" target="_blank" rel="noreferrer"><span className="facebook-icon" aria-hidden="true">f</span></a>
            <a href={tiktok.url} aria-label="Humenera on TikTok" target="_blank" rel="noreferrer"><span className="tiktok-icon" aria-hidden="true">♪</span></a>
            <a href={youtube.url} aria-label="Humenera on YouTube" target="_blank" rel="noreferrer"><Youtube size={20} /></a>
            <a href={googleBusiness} aria-label="Humenera on Google" target="_blank" rel="noreferrer"><span className="google-icon" aria-hidden="true">G</span></a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {year} Humenera. Payments are processed securely by PayFast.</span>
        <a href="/humenera.vcf"><Download size={14} /> Save contact</a>
      </div>
    </footer>
  )
}
