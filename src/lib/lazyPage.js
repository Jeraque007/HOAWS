import { createElement, lazy, useState } from 'react'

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

async function loadPage(importer) {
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
      return new Promise(() => {}) // keep the current screen while the page reloads
    }
    throw error
  }
}

/**
 * A code-split page with a preload() method. Once preloaded it renders straight
 * away; React.lazy would show the loading spinner first even for loaded code.
 */
export function lazyPage(importer) {
  let loaded = null
  const load = async () => {
    const module = await loadPage(importer)
    loaded = module.default
    return module
  }
  const Lazy = lazy(load)

  function Page(props) {
    // Chosen once per mount: swapping later would remount and lose page state.
    const [Component] = useState(() => loaded || Lazy)
    return createElement(Component, props)
  }
  Page.preload = load
  return Page
}
