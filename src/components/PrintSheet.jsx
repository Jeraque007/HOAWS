import { createPortal } from 'react-dom'
import { contactEmail, contactPhone, siteUrl } from '../lib/site'
import './PrintSheet.css'

const website = siteUrl.replace('https://', '')

/** Logo, brand name and document type: the top of every printed document. */
export function PrintHeader({ label, reference }) {
  return (
    <header className="print-head">
      <img src="/brand/humenera-logo.webp" alt="Humenera" width="172" height="57" />
      <div>
        <p className="print-head-label">{label}</p>
        {reference && <p className="print-head-ref">{reference}</p>}
      </div>
    </header>
  )
}

export function PrintFooter({ note }) {
  return (
    <footer className="print-foot">
      <strong>Humenera</strong> · Fourways, Sandton, South Africa · {contactEmail} · {contactPhone} · {website}
      {note && <><br />{note}</>}
    </footer>
  )
}

/**
 * A print-only copy placed directly in <body>. While it exists the rest of the
 * site is left out of the print, so there are no blank or stray pages.
 */
export default function PrintSheet({ children }) {
  return createPortal(<div className="print-sheet">{children}</div>, document.body)
}
