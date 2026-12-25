import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Download, FilePlus2, LogOut, Pencil, Printer, RefreshCw, Search, ShieldCheck, Trash2, Upload } from 'lucide-react'
import {
  deleteOpsSop,
  getAdminSession,
  getOpsSops,
  importOpsSops,
  saveOpsSop,
  signInAdmin,
  signOutAdmin,
  subscribeToAdminAuth,
} from '../lib/supabase'
import PrintSheet, { PrintFooter, PrintHeader } from '../components/PrintSheet'
import { printBranded } from '../lib/print'
import './OpsManual.css'

const ADD_RE = /(\[Add:[^\]]*\])/g
const hasAddMarker = sop => JSON.stringify(sop.body || {}).includes('[Add:')

const emptySop = {
  code: '',
  title: '',
  category: 'Delivery',
  owner_role: 'Owner',
  sort_order: 0,
  body: { purpose: '', trigger: '', timeframe: '', steps: [], checks: [], templates: [], handoff: [], related: [] },
}

/** Shows text with any "[Add: ...]" placeholder highlighted. */
function Marked({ text }) {
  return String(text || '').split(ADD_RE).map((part, index) =>
    part.startsWith('[Add:') ? <mark key={index}>{part}</mark> : <span key={index}>{part}</span>,
  )
}

export function SopView({ sop, onSelectCode }) {
  const body = sop.body || {}
  return (
    <article className="ops-sop">
      <header>
        <p className="ops-code">{sop.code} · {sop.category}{sop.owner_role ? ` · ${sop.owner_role}` : ''}</p>
        <h2>{sop.title}</h2>
      </header>
      {body.purpose && <p className="ops-purpose"><Marked text={body.purpose} /></p>}
      <dl className="ops-facts">
        {body.trigger && <div><dt>When</dt><dd><Marked text={body.trigger} /></dd></div>}
        {body.timeframe && <div><dt>Timeframe</dt><dd><Marked text={body.timeframe} /></dd></div>}
      </dl>
      {body.steps?.length > 0 && (
        <section><h3>Steps</h3><ol>{body.steps.map((step, i) => <li key={i}><Marked text={step} /></li>)}</ol></section>
      )}
      {body.checks?.length > 0 && (
        <section><h3>Done when</h3><ul className="ops-checks">{body.checks.map((c, i) => <li key={i}><Marked text={c} /></li>)}</ul></section>
      )}
      {body.templates?.length > 0 && (
        <section>
          <h3>Templates</h3>
          {body.templates.map((t, i) => (
            <div className="ops-template" key={i}>
              <div className="ops-template-head">
                <strong>{t.title}</strong>
                <button type="button" className="ops-link-button" onClick={() => navigator.clipboard?.writeText(t.body)}>Copy</button>
              </div>
              <pre>{t.body}</pre>
            </div>
          ))}
        </section>
      )}
      {body.handoff?.length > 0 && (
        <section><h3>Handing this to someone else</h3><ul>{body.handoff.map((h, i) => <li key={i}><Marked text={h} /></li>)}</ul></section>
      )}
      {body.related?.length > 0 && (
        <p className="ops-related">
          Related:{' '}
          {body.related.map((code, i) => (
            <span key={code}>{i ? ', ' : ''}{onSelectCode ? <button type="button" className="ops-link-button" onClick={() => onSelectCode(code)}>{code}</button> : code}</span>
          ))}
        </p>
      )}
      {sop.updated_at && <p className="ops-updated">Last updated {new Date(sop.updated_at).toLocaleDateString('en-ZA', { dateStyle: 'medium' })}</p>}
    </article>
  )
}

const lines = value => String(value || '').split('\n').map(s => s.trim()).filter(Boolean)

function SopEditor({ initial, onCancel, onSaved }) {
  const body = initial.body || {}
  const [form, setForm] = useState({
    code: initial.code,
    title: initial.title,
    category: initial.category,
    owner_role: initial.owner_role || '',
    sort_order: initial.sort_order || 0,
    purpose: body.purpose || '',
    trigger: body.trigger || '',
    timeframe: body.timeframe || '',
    steps: (body.steps || []).join('\n'),
    checks: (body.checks || []).join('\n'),
    handoff: (body.handoff || []).join('\n'),
    related: (body.related || []).join(', '),
  })
  const [templates, setTemplates] = useState(body.templates || [])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = key => event => setForm(current => ({ ...current, [key]: event.target.value }))

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const sop = {
      code: form.code,
      title: form.title,
      category: form.category,
      owner_role: form.owner_role,
      sort_order: form.sort_order,
      body: {
        purpose: form.purpose,
        trigger: form.trigger,
        timeframe: form.timeframe,
        steps: lines(form.steps),
        checks: lines(form.checks),
        handoff: lines(form.handoff),
        related: form.related.split(/[\s,]+/).filter(Boolean),
        templates,
      },
    }
    const { data, error: saveError } = await saveOpsSop(sop, initial.code || null)
    setSaving(false)
    if (saveError) return setError(saveError.message || 'Could not save.')
    onSaved(data, initial.code)
  }

  return (
    <form className="ops-editor" onSubmit={submit}>
      <h2>{initial.code ? `Edit ${initial.code}` : 'New SOP'}</h2>
      <div className="ops-editor-grid">
        <label className="hm-field">Code<input value={form.code} onChange={set('code')} placeholder="OPS-16" required pattern="[A-Za-z]{2,6}-[0-9]{2,3}" /></label>
        <label className="hm-field">Title<input value={form.title} onChange={set('title')} required maxLength={160} /></label>
        <label className="hm-field">Category<input value={form.category} onChange={set('category')} list="ops-categories" maxLength={60} /></label>
        <label className="hm-field">Owner role<input value={form.owner_role} onChange={set('owner_role')} list="ops-roles" maxLength={60} /></label>
        <label className="hm-field">Order<input type="number" min="0" max="9999" value={form.sort_order} onChange={set('sort_order')} /></label>
        <label className="hm-field">Related codes<input value={form.related} onChange={set('related')} placeholder="OPS-01, OPS-02" /></label>
      </div>
      <datalist id="ops-categories">{['Roles', 'Sales', 'Orders', 'Delivery', 'Monthly services', 'Billing', 'Quality checks', 'Risk', 'Team'].map(c => <option key={c} value={c} />)}</datalist>
      <datalist id="ops-roles">{['Owner', 'Designer', 'Content/Social', 'Admin/Billing'].map(r => <option key={r} value={r} />)}</datalist>
      <label className="hm-field">Purpose<textarea rows={2} value={form.purpose} onChange={set('purpose')} /></label>
      <label className="hm-field">When it applies<textarea rows={2} value={form.trigger} onChange={set('trigger')} /></label>
      <label className="hm-field">Timeframe<input value={form.timeframe} onChange={set('timeframe')} /></label>
      <label className="hm-field">Steps (one per line)<textarea rows={8} value={form.steps} onChange={set('steps')} /></label>
      <label className="hm-field">Done when (one per line)<textarea rows={3} value={form.checks} onChange={set('checks')} /></label>
      <label className="hm-field">Handing this to someone else (one per line)<textarea rows={3} value={form.handoff} onChange={set('handoff')} /></label>

      <fieldset className="ops-templates-edit">
        <legend>Templates</legend>
        {templates.map((t, i) => (
          <div key={i} className="ops-template-edit">
            <input aria-label="Template title" value={t.title} placeholder="Template title" onChange={e => setTemplates(ts => ts.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <textarea aria-label="Template text" rows={6} value={t.body} onChange={e => setTemplates(ts => ts.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))} />
            <button type="button" className="ops-link-button" onClick={() => setTemplates(ts => ts.filter((_, j) => j !== i))}>Remove template</button>
          </div>
        ))}
        <button type="button" className="hm-button-ghost" onClick={() => setTemplates(ts => [...ts, { title: '', body: '' }])} disabled={templates.length >= 12}>Add template</button>
      </fieldset>

      {error && <p className="hm-alert hm-alert-error" role="alert">{error}</p>}
      <div className="ops-editor-actions">
        <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save SOP'}</button>
        <button className="hm-button-ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

export default function OpsManual() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [sops, setSops] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [onlyTodo, setOnlyTodo] = useState(false)
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  // The SOPs being printed, or null.
  const [printing, setPrinting] = useState(null)
  const fileRef = useRef(null)
  // Whose manual is on screen; see applySession.
  const userRef = useRef(null)

  useEffect(() => {
    let active = true
    getAdminSession().then(({ data }) => {
      if (!active) return
      applySession(data?.session || null)
      setAuthLoading(false)
    }).catch(() => active && setAuthLoading(false))
    const unsubscribe = subscribeToAdminAuth(next => active && applySession(next))
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  // A different sign-in (or signing out) clears the manual in the same update,
  // so it is never shown to the wrong person.
  function applySession(next) {
    const nextUser = next?.user?.id || null
    if (nextUser !== userRef.current) {
      userRef.current = nextUser
      setSops([])
      setSelected(null)
      setEditing(null)
      setLoading(false)
    }
    setSession(next)
  }

  const load = useCallback(async () => {
    const requestedFor = userRef.current
    setLoading(true)
    setError('')
    const result = await getOpsSops()
    if (requestedFor !== userRef.current) return // signed-in user changed meanwhile
    if (result.error) {
      setError(result.error.message || 'Could not load the manual.')
      setSops([])
    } else setSops(result.data)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (session) load()
  }, [session, load])

  useEffect(() => {
    const clear = () => setPrinting(null)
    window.addEventListener('afterprint', clear)
    return () => window.removeEventListener('afterprint', clear)
  }, [])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    return sops.filter(sop => (!onlyTodo || hasAddMarker(sop)) && (!search || JSON.stringify(sop).toLowerCase().includes(search)))
  }, [sops, query, onlyTodo])

  const groups = useMemo(() => {
    const map = new Map()
    for (const sop of filtered) {
      if (!map.has(sop.category)) map.set(sop.category, [])
      map.get(sop.category).push(sop)
    }
    return [...map.entries()]
  }, [filtered])

  const current = sops.find(sop => sop.code === selected) || null
  const todoCount = sops.filter(hasAddMarker).length

  async function signIn(event) {
    event.preventDefault()
    setAuthError('')
    const { error: signInError } = await signInAdmin(credentials.email, credentials.password)
    if (signInError) setAuthError(signInError.message || 'Sign in failed.')
    setCredentials(c => ({ ...c, password: '' }))
  }

  function onSaved(saved, previousCode) {
    setSops(list => {
      const rest = list.filter(s => s.code !== saved.code && s.code !== previousCode)
      return [...rest, saved].sort((a, b) => a.category.localeCompare(b.category) || a.sort_order - b.sort_order || a.code.localeCompare(b.code))
    })
    setSelected(saved.code)
    setEditing(null)
    setNotice(`${saved.code} saved.`)
  }

  async function remove(sop) {
    if (!window.confirm(`Delete ${sop.code} "${sop.title}"? Export a backup first if you might need it.`)) return
    const { error: deleteError } = await deleteOpsSop(sop.code)
    if (deleteError) return setError(deleteError.message)
    setSops(list => list.filter(s => s.code !== sop.code))
    setSelected(null)
    setNotice(`${sop.code} deleted.`)
  }

  async function importFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setNotice('')
    try {
      if (file.size > 2_000_000) throw new Error('That file is too large for a manual (over 2 MB).')
      const parsed = JSON.parse(await file.text())
      const list = Array.isArray(parsed) ? parsed : parsed?.sops
      if (!Array.isArray(list)) throw new Error('This is not a manual file. Expected a list of SOPs.')
      const replacing = list.filter(item => sops.some(s => s.code === String(item?.code || '').toUpperCase())).length
      if (!window.confirm(`Import ${list.length} SOPs?${replacing ? ` ${replacing} existing SOPs with the same code will be replaced.` : ''}`)) return
      const { count, error: importError } = await importOpsSops(list)
      if (importError) throw importError
      setNotice(`Imported ${count} SOPs.`)
      load()
    } catch (err) {
      setError(err instanceof SyntaxError ? 'That file is not valid JSON.' : err.message || 'Import failed.')
    }
  }

  function exportFile() {
    const date = new Date().toISOString().slice(0, 10)
    const payload = {
      title: 'Humenera operations manual',
      version: date,
      sops: sops.map(({ code, title, category, owner_role, sort_order, body }) => ({ code, title, category, owner_role, sort_order, body })),
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `humenera-ops-manual-${date}.json` })
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // The print copy is on the page by the time this runs.
  useEffect(() => {
    if (!printing) return
    const [first] = printing
    printBranded(printing.length > 1 ? 'Operations manual' : `${first.code} ${first.title}`)
  }, [printing])

  return (
    <main className="ops-manual">
      <section className="hm-hero ops-hero">
        <div className="container">
          <p className="hm-kicker">Private workspace</p>
          <h1>Operations manual</h1>
          <p>How Humenera runs: roles, procedures, timeframes and email templates. Visible only to admins.</p>
        </div>
      </section>

      <section className="container ops-body">
        {authLoading && <p className="ops-muted">Checking your session…</p>}

        {!authLoading && !session && (
          <form className="hm-card ops-login" onSubmit={signIn}>
            <ShieldCheck size={30} aria-hidden="true" />
            <h2>Admin sign in</h2>
            <label className="hm-field">Email<input type="email" autoComplete="username" value={credentials.email} onChange={e => setCredentials(c => ({ ...c, email: e.target.value }))} required /></label>
            <label className="hm-field">Password<input type="password" autoComplete="current-password" value={credentials.password} onChange={e => setCredentials(c => ({ ...c, password: e.target.value }))} required /></label>
            {authError && <p className="hm-alert hm-alert-error" role="alert">{authError}</p>}
            <button className="button button-primary" type="submit">Sign in</button>
          </form>
        )}

        {session && (
          <>
            <div className="ops-toolbar">
              <button type="button" className="hm-button-ghost" onClick={() => { setEditing(emptySop); setSelected(null) }}><FilePlus2 size={15} aria-hidden="true" /> New SOP</button>
              <button type="button" className="hm-button-ghost" onClick={() => fileRef.current?.click()}><Upload size={15} aria-hidden="true" /> Import file</button>
              <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importFile} />
              <button type="button" className="hm-button-ghost" onClick={exportFile} disabled={!sops.length}><Download size={15} aria-hidden="true" /> Export file</button>
              <button type="button" className="hm-button-ghost" onClick={() => setPrinting(sops)} disabled={!sops.length}><Printer size={15} aria-hidden="true" /> Print all</button>
              <button type="button" className="hm-button-ghost" onClick={load} disabled={loading}><RefreshCw size={15} aria-hidden="true" /> {loading ? 'Loading…' : 'Refresh'}</button>
              <button type="button" className="hm-button-ghost" onClick={() => signOutAdmin()}><LogOut size={15} aria-hidden="true" /> Sign out</button>
            </div>

            {error && <p className="hm-alert hm-alert-error" role="alert">{error}</p>}
            {notice && <p className="ops-notice" role="status">{notice}</p>}

            {!loading && !sops.length && !editing && !error && (
              <div className="hm-card ops-empty">
                <h2>The manual is empty</h2>
                <p>Choose <strong>Import file</strong> and pick <code>private/ops-manual.json</code> from the project folder to load the Humenera roles and procedures.</p>
              </div>
            )}

            {(sops.length > 0 || editing) && (
              <div className="ops-layout">
                <nav className="ops-nav" aria-label="SOPs">
                  <label className="ops-search">
                    <Search size={16} aria-hidden="true" />
                    <span className="visually-hidden">Search the manual</span>
                    <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search the manual" />
                  </label>
                  {todoCount > 0 && (
                    <label className="ops-todo">
                      <input type="checkbox" checked={onlyTodo} onChange={e => setOnlyTodo(e.target.checked)} />
                      <AlertTriangle size={14} aria-hidden="true" /> {todoCount} need your details
                    </label>
                  )}
                  {groups.map(([category, items]) => (
                    <div key={category} className="ops-group">
                      <p>{category}</p>
                      <ul>
                        {items.map(sop => (
                          <li key={sop.code}>
                            <button type="button" aria-current={sop.code === selected ? 'true' : undefined} onClick={() => { setSelected(sop.code); setEditing(null) }}>
                              <span>{sop.code}</span> {sop.title}{hasAddMarker(sop) && <AlertTriangle size={13} aria-label="Needs your details" />}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {!groups.length && <p className="ops-muted">No matches.</p>}
                </nav>

                <div className="ops-main">
                  {editing && <SopEditor key={editing.code || 'new'} initial={editing} onCancel={() => setEditing(null)} onSaved={onSaved} />}
                  {!editing && current && (
                    <>
                      <div className="ops-main-actions">
                        <button type="button" className="hm-button-ghost" onClick={() => setEditing(current)}><Pencil size={15} aria-hidden="true" /> Edit</button>
                        <button type="button" className="hm-button-ghost" onClick={() => setPrinting([current])}><Printer size={15} aria-hidden="true" /> Print / save PDF</button>
                        <button type="button" className="hm-button-ghost ops-danger" onClick={() => remove(current)}><Trash2 size={15} aria-hidden="true" /> Delete</button>
                      </div>
                      <SopView sop={current} onSelectCode={code => sops.some(s => s.code === code) && setSelected(code)} />
                    </>
                  )}
                  {!editing && !current && <p className="ops-muted ops-pick">Choose an SOP from the list.</p>}
                </div>
              </div>
            )}

            {printing && (
              <PrintSheet>
                {printing.length > 1 && (
                  <div className="ops-print-cover print-page">
                    <img src="/brand/humenera-logo.webp" alt="Humenera" width="320" height="105" />
                    <h1>Operations manual</h1>
                    <p>Internal. Printed {new Date().toLocaleDateString('en-ZA', { dateStyle: 'long' })}.</p>
                  </div>
                )}
                {printing.map(sop => (
                  <div className="print-page" key={sop.code}>
                    <PrintHeader label="Operations manual" reference={sop.code} />
                    <SopView sop={sop} />
                    <PrintFooter note="Internal document. Do not share outside Humenera." />
                  </div>
                ))}
              </PrintSheet>
            )}
          </>
        )}
      </section>
    </main>
  )
}
