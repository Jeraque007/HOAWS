import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles.css'
import App, { preloadPage } from './App'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

/**
 * True when the HTML on screen was prerendered for exactly this address. It was
 * not for links with a query (/shop?q=logo), unknown URLs (404.html has no
 * canonical) or the dev server (empty root).
 */
function isPrerenderedHere() {
  const canonical = document.querySelector('link[rel="canonical"]')
  return container.hasChildNodes()
    && !window.location.search
    && Boolean(canonical)
    && new URL(canonical.href).pathname === window.location.pathname
}

function start() {
  if (isPrerenderedHere()) hydrateRoot(container, app)
  else createRoot(container).render(app)
}

// The prerendered page stays on screen until its code is ready. If the code
// cannot be loaded, render anyway so the router can try again.
preloadPage(window.location.pathname).then(start, start)
