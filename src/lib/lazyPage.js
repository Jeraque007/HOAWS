import { lazy } from 'react'

const RELOAD_FLAG = 'humenera-chunk-reload'

/**
 * React.lazy with a safety net for deploys. Page code is split into hashed
 * files; after a new deploy (or a restarted preview server) a tab that was
 * already open still asks for the old file names and every click silently
 * fails. When a page file cannot be loaded, reload once to pick up the new
 * build instead of leaving the visitor stuck.
 */
// Storage can be switched off by browser policy, where even reading
// sessionStorage throws. None of that may stop a page that loaded fine.
function storage(action) {
  try {
    return typeof window === 'undefined' ? null : action(window.sessionStorage)
  } catch {
    return null
  }
}

export function lazyPage(importer) {
  return lazy(async () => {
    try {
      const module = await importer()
      storage(store => store.removeItem(RELOAD_FLAG))
      return module
    } catch (error) {
      const alreadyReloaded = storage(store => store.getItem(RELOAD_FLAG))
      // Reload only when the flag can be stored, so a blocked store can never
      // cause a reload loop.
      if (typeof window !== 'undefined' && !alreadyReloaded && storage(store => { store.setItem(RELOAD_FLAG, '1'); return true })) {
        window.location.reload()
        return new Promise(() => {}) // keep showing the loader while the page reloads
      }
      throw error
    }
  })
}
