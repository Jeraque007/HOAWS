import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The footer year must match between the prerendered HTML and the first
  // browser render; Footer.jsx then updates it to the visitor's current year.
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  // scripts/prerender.mjs uses this to link each page's own CSS and JS.
  build: { manifest: true },
})
