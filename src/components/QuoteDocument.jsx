import { useEffect, useMemo, useState } from 'react'
import { Copy, Mail, Plus, Printer, Save, Trash2, X } from 'lucide-react'
import { formatUsd, getProduct } from '../lib/pricing'
import { contactEmail, contactPhone, siteUrl } from '../lib/site'
import { QUOTE_VALID_DAYS, defaultPaymentTerms, quoteTerms, quoteTermsLinks } from '../content/quoteTerms'
import './QuoteDocument.css'

const MAX_LINES = 40

// Local calendar date (not UTC), so a quote made late in the evening in
// South Africa is not dated the day before.
function isoDate(date) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function addDays(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return isoDate(date)
}

function displayDate(value) {
  const date = value ? new Date(`${value}T12:00:00`) : null
  if (!date || Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('en-ZA', { dateStyle: 'long' }).format(date)
}

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0
}

// Starting prices for each requested item, taken from the live catalogue so
// the admin only adjusts what differs.
function seedLine(item) {
  const product = getProduct(item.id)
  const qty = Math.max(1, Math.floor(Number(item.qty)) || 1)
  let onceUsd = 0
  let monthlyUsd = 0
  if (product?.kind === 'tier1') {
    onceUsd = product.onceUsd || 0
    monthlyUsd = product.monthlyUsd || 0
  } else if (product) {
    if (product.unit === 'month') monthlyUsd = product.usd
    else onceUsd = product.usd
  }
  return { name: item.name || product?.name || String(item.id || 'Item'), qty, onceUsd, monthlyUsd }
}

function initialLines(quote) {
  if (Array.isArray(quote.quoted_items) && quote.quoted_items.length) {
    return quote.quoted_items.map(line => ({
      name: String(line.name || ''),
      qty: Math.max(1, Number(line.qty) || 1),
      onceUsd: money(line.once_usd),
      monthlyUsd: money(line.monthly_usd),
    }))
  }
  if (Array.isArray(quote.items) && quote.items.length) return quote.items.map(seedLine)
  return [{ name: quote.topic || 'Website design', qty: 1, onceUsd: 0, monthlyUsd: 0 }]
}

function totals(lines) {
  return lines.reduce(
    (sum, line) => ({
      once: sum.once + money(line.onceUsd) * line.qty,
      monthly: sum.monthly + money(line.monthlyUsd) * line.qty,
    }),
    { once: 0, monthly: 0 },
  )
}

function linePrice(line) {
  const parts = []
  if (money(line.onceUsd)) parts.push(formatUsd(money(line.onceUsd) * line.qty))
  if (money(line.monthlyUsd)) parts.push(`${formatUsd(money(line.monthlyUsd) * line.qty)}/month`)
  return parts.join(' + ') || 'Included'
}

function emailText({ quote, lines, sum, validUntil, paymentTerms, note }) {
  const rows = lines.map(line => `- ${line.qty > 1 ? `${line.qty} x ` : ''}${line.name}: ${linePrice(line)}`)
  const terms = quoteTerms.map(term => `${term.heading}: ${term.text}`)
  const links = quoteTermsLinks.map(link => `${link.label}: ${siteUrl}${link.path}`)
  return [
    `Hi ${quote.name.split(' ')[0] || quote.name},`,
    '',
    note || 'Thank you for asking us to quote. Here is what we propose.',
    '',
    `Quote ${quote.reference}`,
    ...rows,
    '',
    `Once-off total: ${formatUsd(sum.once)}`,
    ...(sum.monthly ? [`Monthly total: ${formatUsd(sum.monthly)}/month`] : []),
    `Valid until: ${displayDate(validUntil)}`,
    `Payment: ${paymentTerms}`,
    '',
    'To accept, reply to this email with your reference number.',
    '',
    'Key terms',
    ...terms,
    '',
    'Full terms',
    ...links,
    '',
    'Kind regards,',
    'Humenera',
    `${contactEmail} | ${contactPhone} | ${siteUrl.replace('https://', '')}`,
  ].join('\n')
}

/**
 * Turns a quote request into a quote the customer can receive: editable lines,
 * a valid-until date, payment terms and the standard terms summary. It prints
 * (or saves as PDF) as a one-page document and copies as plain email text.
 */
export default function QuoteDocument({ quote, onSave, onClose }) {
  const [lines, setLines] = useState(() => initialLines(quote))
  const [validUntil, setValidUntil] = useState(quote.quote_valid_until || addDays(QUOTE_VALID_DAYS))
  const [paymentTerms, setPaymentTerms] = useState(quote.quote_payment_terms || defaultPaymentTerms)
  const [note, setNote] = useState(quote.quote_note || '')
  const [status, setStatus] = useState('')

  // Unnamed lines are dropped everywhere (preview, totals, email and save),
  // so the totals always match the lines the customer sees.
  const namedLines = useMemo(() => lines.filter(line => line.name.trim()), [lines])
  const sum = useMemo(() => totals(namedLines), [namedLines])
  const issued = quote.quoted_at ? isoDate(new Date(quote.quoted_at)) : isoDate(new Date())

  useEffect(() => {
    const clear = () => document.body.classList.remove('printing-quote')
    window.addEventListener('afterprint', clear)
    return () => {
      window.removeEventListener('afterprint', clear)
      clear()
    }
  }, [])

  function updateLine(index, changes) {
    setLines(current => current.map((line, i) => (i === index ? { ...line, ...changes } : line)))
  }

  function addLine() {
    setLines(current => (current.length >= MAX_LINES ? current : [...current, { name: '', qty: 1, onceUsd: 0, monthlyUsd: 0 }]))
  }

  function removeLine(index) {
    setLines(current => current.filter((_, i) => i !== index))
  }

  async function save() {
    setStatus('saving')
    const cleanLines = lines
      .filter(line => line.name.trim())
      .map(line => ({ name: line.name.trim().slice(0, 200), qty: line.qty, once_usd: money(line.onceUsd), monthly_usd: money(line.monthlyUsd) }))
    const ok = await onSave({
      status: quote.status === 'new' || quote.status === 'in_review' ? 'quoted' : quote.status,
      quoted_items: cleanLines,
      quoted_once_usd: Math.round(sum.once * 100) / 100,
      quoted_monthly_usd: Math.round(sum.monthly * 100) / 100,
      quote_valid_until: validUntil,
      quote_payment_terms: paymentTerms,
      quote_note: note,
    })
    setStatus(ok ? 'saved' : 'error')
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailText({ quote, lines: namedLines, sum, validUntil, paymentTerms, note }))
      setStatus('copied')
    } catch {
      setStatus('copy-failed')
    }
  }

  function print() {
    document.body.classList.add('printing-quote')
    window.print()
  }

  const mailto = `mailto:${quote.email}?subject=${encodeURIComponent(`Your Humenera quote ${quote.reference}`)}`

  return (
    <div className="qd">
      <div className="qd-editor">
        <div className="qd-editor-head">
          <h4>Prepare quote</h4>
          <button type="button" className="hm-button-ghost" onClick={onClose}><X size={15} aria-hidden="true" /> Close</button>
        </div>

        <table className="qd-lines">
          <thead>
            <tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Once-off (USD)</th><th scope="col">Monthly (USD)</th><th scope="col"><span className="visually-hidden">Remove</span></th></tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={index}>
                <td><input aria-label="Item" value={line.name} maxLength={200} onChange={e => updateLine(index, { name: e.target.value })} /></td>
                <td><input aria-label="Quantity" type="number" min="1" max="999" value={line.qty} onChange={e => updateLine(index, { qty: Math.min(999, Math.max(1, Math.floor(Number(e.target.value)) || 1)) })} /></td>
                <td><input aria-label="Once-off price each" type="number" min="0" step="0.01" value={line.onceUsd} onChange={e => updateLine(index, { onceUsd: e.target.value })} /></td>
                <td><input aria-label="Monthly price each" type="number" min="0" step="0.01" value={line.monthlyUsd} onChange={e => updateLine(index, { monthlyUsd: e.target.value })} /></td>
                <td><button type="button" className="qd-icon" onClick={() => removeLine(index)} aria-label={`Remove ${line.name || 'line'}`}><Trash2 size={15} aria-hidden="true" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="hm-button-ghost" onClick={addLine} disabled={lines.length >= MAX_LINES}><Plus size={15} aria-hidden="true" /> Add line</button>

        <div className="qd-fields">
          <label className="hm-field">Valid until<input type="date" value={validUntil} min={isoDate(new Date())} onChange={e => setValidUntil(e.target.value)} /></label>
          <label className="hm-field">Payment terms<input value={paymentTerms} maxLength={300} onChange={e => setPaymentTerms(e.target.value)} /></label>
          <label className="hm-field qd-wide">Note to the customer (optional)<textarea rows={2} value={note} maxLength={1000} onChange={e => setNote(e.target.value)} /></label>
        </div>

        <div className="qd-actions">
          <button type="button" className="button button-primary" onClick={save} disabled={status === 'saving'}><Save size={15} aria-hidden="true" /> {status === 'saving' ? 'Saving…' : 'Save quote'}</button>
          <button type="button" className="hm-button-ghost" onClick={print}><Printer size={15} aria-hidden="true" /> Print / save PDF</button>
          <button type="button" className="hm-button-ghost" onClick={copyEmail}><Copy size={15} aria-hidden="true" /> Copy email text</button>
          <a className="hm-button-ghost" href={mailto}><Mail size={15} aria-hidden="true" /> Open email</a>
        </div>
        <p className="qd-status" role="status">
          {status === 'saved' && 'Quote saved. The request is marked as quoted.'}
          {status === 'error' && 'Could not save the quote. Check the message above.'}
          {status === 'copied' && 'Email text copied. Paste it into your email, and attach the PDF if you like.'}
          {status === 'copy-failed' && 'Your browser blocked copying. Use Print / save PDF instead.'}
        </p>
      </div>

      <article className="quote-doc" aria-label={`Quote ${quote.reference} preview`}>
        <header className="quote-doc-head">
          <img src="/brand/humenera-logo.webp" alt="Humenera" width="160" height="53" />
          <div>
            <h2>Quote</h2>
            <p>{quote.reference}</p>
          </div>
        </header>

        <dl className="quote-doc-meta">
          <div><dt>For</dt><dd>{quote.name}{quote.business_name ? `, ${quote.business_name}` : ''}<br />{quote.email}</dd></div>
          <div><dt>Date</dt><dd>{displayDate(issued)}</dd></div>
          <div><dt>Valid until</dt><dd>{displayDate(validUntil)}</dd></div>
        </dl>

        {note && <p className="quote-doc-note">{note}</p>}

        <table className="quote-doc-table">
          <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Price</th></tr></thead>
          <tbody>
            {namedLines.map((line, index) => (
              <tr key={index}><td>{line.name}</td><td>{line.qty}</td><td>{linePrice(line)}</td></tr>
            ))}
          </tbody>
          <tfoot>
            <tr><th scope="row" colSpan={2}>Once-off total</th><td>{formatUsd(sum.once)}</td></tr>
            {sum.monthly > 0 && <tr><th scope="row" colSpan={2}>Monthly total</th><td>{formatUsd(sum.monthly)}/month</td></tr>}
          </tfoot>
        </table>

        <p className="quote-doc-pay"><strong>Payment:</strong> {paymentTerms} Prices are in US dollars and paid in rand through PayFast at the rate on the day you pay. To accept, reply with your reference number.</p>

        <section className="quote-doc-terms">
          <h3>Key terms</h3>
          <dl>
            {quoteTerms.map(term => (
              <div key={term.heading}><dt>{term.heading}</dt><dd>{term.text}</dd></div>
            ))}
          </dl>
          <p>
            These terms summarise our full policies, which apply to this quote:{' '}
            {quoteTermsLinks.map((link, index) => (
              <span key={link.path}>{index ? ', ' : ''}{link.label} ({siteUrl.replace('https://', '')}{link.path})</span>
            ))}.
          </p>
        </section>

        <footer className="quote-doc-foot">
          Humenera · Fourways, Sandton, South Africa · {contactEmail} · {contactPhone} · {siteUrl.replace('https://', '')}
        </footer>
      </article>
    </div>
  )
}
