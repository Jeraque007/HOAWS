import { lazy } from 'react'

const RELOAD_FLAG = 'humenera-chunk-reload'

/**
 * React.lazy with a safety net for deploys. Page code is split into hashed
 * files; after a new deploy (or a restarted preview server) a tab that was
 * already open still asks for the old file names and every click silently
 * fails. When a page file cannot be loaded, reload once to pick up the new
 * build instead of leaving the visitor stuck.
 */
export function lazyPage(importer) {
  return lazy(async () => {
    try {
      const module = await importer()
      if (typeof window !== 'undefined') window.sessionStorage.removeItem(RELOAD_FLAG)
      return module
    } catch (error) {
      if (typeof window !== 'undefined' && !window.sessionStorage.getItem(RELOAD_FLAG)) {
        window.sessionStorage.setItem(RELOAD_FLAG, '1')
        window.location.reload()
        return new Promise(() => {}) // keep showing the loader while the page reloads
      }
      throw error
    }
  })
}
