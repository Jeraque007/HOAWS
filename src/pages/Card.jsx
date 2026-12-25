import { useState } from 'react'
import { Check, Download, Facebook, Globe, Instagram, Mail, MessageCircle, Phone, RotateCw, Share2, Youtube } from 'lucide-react'
import PageHero from '../components/PageHero'
import { contactEmail, contactPhone, contactPhoneTel, siteUrl, socials, whatsapp } from '../lib/site'
import './Card.css'

const [instagram, facebook, tiktok, youtube] = socials
const cardUrl = `${siteUrl}/digital-card`

export default function Card() {
  const [flipped, setFlipped] = useState(false)
  const [shareState, setShareState] = useState('')

  function flipFromCard(event) {
    if (event.target.closest?.('a, button')) return
    setFlipped(current => !current)
  }

  async function share() {
    const data = { title: 'Humenera digital card', text: 'Sylvana Ellis, Humenera', url: cardUrl }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(cardUrl)
      setShareState('copied')
    } catch (error) {
      if (error?.name === 'AbortError') return
      setShareState('failed')
    }
    setTimeout(() => setShareState(''), 2500)
  }

  return (
    <main className="digital-card-page">
      <PageHero
        kicker="Digital Card"
        title={<>Our card,<br /><em>in your pocket.</em></>}
        copy="Tap a detail to get in touch, save the contact to your phone, or flip the card for a QR code you can show someone else."
      />

      <section className="section card-section">
        <div className="container card-layout">
          <div className="card-stage">
            <div className={`biz-card ${flipped ? 'is-flipped' : ''}`} onClick={flipFromCard}>
              <div className="biz-card-inner">
                <div className="biz-card-face biz-card-front" aria-hidden={flipped}>
                  <img
                    src="/brand/business-card.webp"
                    alt="Humenera business card: Sylvana Ellis, digital@humenera.com, +27 74 014 5161, www.humenera.com"
                    width="875"
                    height="500"
                    fetchPriority="high"
                    decoding="async"
                  />
                  <a className="card-hotspot hotspot-email" href={`mailto:${contactEmail}`} tabIndex={flipped ? -1 : 0}>
                    <span className="visually-hidden">Email {contactEmail}</span>
                  </a>
                  <a className="card-hotspot hotspot-phone" href={contactPhoneTel} tabIndex={flipped ? -1 : 0}>
                    <span className="visually-hidden">Call {contactPhone}</span>
                  </a>
                  <a className="card-hotspot hotspot-web" href="/" tabIndex={flipped ? -1 : 0}>
                    <span className="visually-hidden">Visit www.humenera.com</span>
                  </a>
                </div>

                <div className="biz-card-face biz-card-back" aria-hidden={!flipped}>
                  <div className="biz-back-qr">
                    <img src="/brand/card-qr.svg" alt="QR code linking to this digital card" width="180" height="180" loading="lazy" />
                  </div>
                  <div className="biz-back-copy">
                    <img src="/brand/humenera-mark-96.webp" alt="" width="44" height="44" loading="lazy" />
                    <p className="biz-back-title">Scan to save Humenera</p>
                    <p>Point a phone camera at the code to open this card.</p>
                    <p className="biz-back-tag">Discover · Connect · Grow</p>
                  </div>
                </div>
              </div>
            </div>

            <button type="button" className="card-flip-button" onClick={() => setFlipped(current => !current)} aria-pressed={flipped}>
              <RotateCw size={16} aria-hidden="true" />
              {flipped ? 'Show the card' : 'Show the QR code'}
            </button>
          </div>

          <div className="card-panel">
            <p className="card-panel-kicker">Sylvana Ellis · Founder</p>
            <h2>Get in touch</h2>

            <a className="card-save" href="/humenera.vcf" download>
              <Download size={18} aria-hidden="true" />
              Save to contacts
            </a>

            <div className="card-actions-grid">
              <a href={contactPhoneTel}><Phone size={18} aria-hidden="true" /> Call</a>
              <a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" /> WhatsApp</a>
              <a href={`mailto:${contactEmail}`}><Mail size={18} aria-hidden="true" /> Email</a>
              <a href="/"><Globe size={18} aria-hidden="true" /> Website</a>
              <button type="button" onClick={share}>
                {shareState === 'copied' ? <Check size={18} aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
                {shareState === 'copied' ? 'Link copied' : shareState === 'failed' ? 'Copy failed' : 'Share card'}
              </button>
            </div>

            <div className="card-socials" aria-label="Social media">
              <a href={instagram.url} target="_blank" rel="noreferrer"><Instagram size={18} aria-hidden="true" /> Instagram</a>
              <a href={facebook.url} target="_blank" rel="noreferrer"><Facebook size={18} aria-hidden="true" /> Facebook</a>
              <a href={tiktok.url} target="_blank" rel="noreferrer"><span className="tiktok-icon" aria-hidden="true">♪</span> TikTok</a>
              <a href={youtube.url} target="_blank" rel="noreferrer"><Youtube size={18} aria-hidden="true" /> YouTube</a>
            </div>

            <p className="card-note">Fourways, Sandton, South Africa · {contactEmail}</p>
          </div>
        </div>
      </section>
    </main>
  )
}
