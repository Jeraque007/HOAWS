import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const reviewFields = 'id, name, rating, message, status, created_at, reviewed_at'

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

function configurationError(feature = 'Reviews') {
  return new Error(`${feature} are not configured yet.`)
}

export async function saveReview(review) {
  if (!supabase) return { data: null, error: configurationError() }

  const { error } = await supabase.from('reviews').insert({
    name: String(review.name || '').trim(),
    rating: Number(review.rating),
    message: String(review.message || '').trim(),
  })

  return { data: null, error }
}

export async function getApprovedReviews() {
  if (!supabase) return { data: [], error: configurationError() }

  return supabase
    .from('reviews')
    .select(reviewFields)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(12)
}

export async function getAdminSession() {
  if (!supabase) return { data: { session: null }, error: configurationError() }
  return supabase.auth.getSession()
}

export function subscribeToAdminAuth(callback) {
  if (!supabase) return () => {}

  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}

export async function signInAdmin(email, password) {
  if (!supabase) return { data: null, error: configurationError() }
  return supabase.auth.signInWithPassword({ email: email.trim(), password })
}

export async function signOutAdmin() {
  if (!supabase) return { error: configurationError() }
  return supabase.auth.signOut()
}

export async function getReviewModerationData() {
  if (!supabase) return { data: null, error: configurationError() }

  const [reviewsResult, notificationsResult] = await Promise.all([
    supabase
      .from('reviews')
      .select(reviewFields)
      .order('created_at', { ascending: false }),
    supabase
      .from('review_notifications')
      .select('id, review_id, notification_type, read_at, created_at')
      .order('created_at', { ascending: false }),
  ])

  if (reviewsResult.error) return { data: null, error: reviewsResult.error }
  if (notificationsResult.error) return { data: null, error: notificationsResult.error }

  return {
    data: {
      reviews: reviewsResult.data || [],
      notifications: notificationsResult.data || [],
    },
    error: null,
  }
}

export async function updateReviewStatus(reviewId, status) {
  if (!supabase) return { data: null, error: configurationError() }
  if (!['approved', 'rejected'].includes(status)) {
    return { data: null, error: new Error('Invalid review status.') }
  }

  return supabase
    .from('reviews')
    .update({ status, reviewed_at: new Date().toISOString() })
    .eq('id', reviewId)
    .select(reviewFields)
    .single()
}

export async function markReviewNotificationRead(notificationId) {
  if (!supabase) return { data: null, error: configurationError() }

  return supabase
    .from('review_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .select('id, read_at')
    .single()
}

/* ---------------------------------------------------------------------------
   Home page announcement popup (public.promo_popups + the "promo-media" bucket)
   --------------------------------------------------------------------------- */

const promoFields = 'id, kicker, headline, body, quote, attribution, image_url, video_url, cta_label, cta_url, is_active, starts_at, ends_at, created_at, updated_at'

function promoConfigurationError() {
  return new Error('The announcement popup is not configured yet.')
}

/** Trims a field and swaps empty strings for nulls so optional columns stay clean. */
function trimToNull(value, maxLength) {
  const text = String(value ?? '').trim()
  return text ? text.slice(0, maxLength) : null
}

function promoPayload(promo) {
  return {
    kicker: trimToNull(promo.kicker, 60),
    headline: trimToNull(promo.headline, 120) || 'Announcement',
    body: trimToNull(promo.body, 1200),
    quote: trimToNull(promo.quote, 300),
    attribution: trimToNull(promo.attribution, 120),
    image_url: trimToNull(promo.image_url, 600),
    video_url: trimToNull(promo.video_url, 600),
    cta_label: trimToNull(promo.cta_label, 60),
    cta_url: trimToNull(promo.cta_url, 600),
    is_active: Boolean(promo.is_active),
    starts_at: promo.starts_at || null,
    ends_at: promo.ends_at || null,
  }
}

/**
 * The newest popup a visitor is allowed to see. Row-level security already hides
 * switched-off and out-of-window rows; the extra check is a cheap safety net.
 */
export async function getActivePromo() {
  if (!supabase) return { data: null, error: promoConfigurationError() }

  const { data, error } = await supabase
    .from('promo_popups')
    .select(promoFields)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(10)

  if (error) return { data: null, error }

  const now = Date.now()
  const live = (data || []).find(promo => {
    const startsAt = promo.starts_at ? new Date(promo.starts_at).getTime() : NaN
    const endsAt = promo.ends_at ? new Date(promo.ends_at).getTime() : NaN
    if (Number.isFinite(startsAt) && now < startsAt) return false
    if (Number.isFinite(endsAt) && now > endsAt) return false
    return true
  })

  return { data: live || null, error: null }
}

export async function getPromoAdminData() {
  if (!supabase) return { data: null, error: promoConfigurationError() }

  const { data, error } = await supabase
    .from('promo_popups')
    .select(promoFields)
    .order('created_at', { ascending: false })

  if (error) return { data: null, error }

  return { data: { promos: data || [] }, error: null }
}

/** Inserts a new popup, or updates the one whose id is passed in. */
export async function savePromo(promo, promoId) {
  if (!supabase) return { data: null, error: promoConfigurationError() }

  const payload = promoPayload(promo)

  if (promoId) {
    return supabase
      .from('promo_popups')
      .update(payload)
      .eq('id', promoId)
      .select(promoFields)
      .single()
  }

  return supabase
    .from('promo_popups')
    .insert(payload)
    .select(promoFields)
    .single()
}

export async function setPromoActive(promoId, isActive) {
  if (!supabase) return { data: null, error: promoConfigurationError() }

  return supabase
    .from('promo_popups')
    .update({ is_active: Boolean(isActive) })
    .eq('id', promoId)
    .select(promoFields)
    .single()
}

export async function deletePromo(promoId) {
  if (!supabase) return { data: null, error: promoConfigurationError() }

  return supabase
    .from('promo_popups')
    .delete()
    .eq('id', promoId)
}

// Some browsers hand back an empty file.type for .mp4/.webm. The storage client
// would then fall back to "text/plain;charset=UTF-8", which the bucket's
// allowed_mime_types rejects, so resolve a correct type from the extension.
const promoMimeByExtension = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

/**
 * Uploads the popup MP4 (kind = 'video') or poster image (kind = 'image') to the
 * public "promo-media" bucket and returns its public URL.
 */
export async function uploadPromoFile(file, kind = 'video') {
  if (!supabase) return { data: null, error: promoConfigurationError() }
  if (!file) return { data: null, error: new Error('Choose a file to upload first.') }

  const fallbackExtension = kind === 'image' ? 'jpg' : 'mp4'
  const extension = (String(file.name || '').split('.').pop() || fallbackExtension)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '') || fallbackExtension
  const fallbackType = kind === 'image' ? 'image/jpeg' : 'video/mp4'
  const contentType = file.type || promoMimeByExtension[extension] || fallbackType
  const folder = kind === 'image' ? 'posters' : 'video'
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`

  const { error } = await supabase.storage
    .from('promo-media')
    .upload(path, file, { cacheControl: '31536000', upsert: false, contentType })

  if (error) return { data: null, error }

  const { data } = supabase.storage.from('promo-media').getPublicUrl(path)
  return { data: { path, url: data?.publicUrl || '' }, error: null }
}

/* ---------------------------------------------------------------------------
   Quote requests, enquiries and orders (supabase/commerce.sql)
   --------------------------------------------------------------------------- */

function commerceConfigurationError() {
  return new Error('Online requests are not configured yet. Please email or WhatsApp us instead.')
}

/**
 * Sends a quote request or enquiry to /api/request, which saves it and emails
 * Humenera and the sender. Returns { reference, confirmationSent }, with a
 * reference like HUM-Q-261222-7F3A9.
 */
export async function submitQuoteRequest(payload) {
  try {
    const response = await fetch('/api/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await response.json()
    if (!response.ok || !data.reference) throw new Error(data.error || '')
    return { data, error: null }
  } catch (error) {
    const known = error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError) && error.message
    return { data: null, error: new Error(known || 'We could not send your request. Please email or WhatsApp us instead.') }
  }
}

const orderFields = 'id, reference, status, customer_first_name, customer_last_name, customer_email, customer_phone, business_name, notes, items, once_usd, monthly_usd, due_today_usd, commitment_months, fx_rate, fx_source, initial_zar, recurring_zar, is_subscription, payment_status, payfast_payment_id, admin_notes, created_at, paid_at'
const quoteFields = 'id, reference, kind, status, name, email, phone, business_name, topic, message, support_level, budget, items, indicative_once_usd, indicative_monthly_usd, admin_notes, quoted_items, quoted_once_usd, quoted_monthly_usd, quote_valid_until, quote_payment_terms, quote_note, quoted_at, created_at'

export async function getCommerceAdminData() {
  if (!supabase) return { data: null, error: commerceConfigurationError() }
  const [orders, quotes] = await Promise.all([
    supabase.from('orders').select(orderFields).order('created_at', { ascending: false }).limit(200),
    supabase.from('quote_requests').select(quoteFields).order('created_at', { ascending: false }).limit(200),
  ])
  if (orders.error) return { data: null, error: orders.error }
  if (quotes.error) return { data: null, error: quotes.error }
  return { data: { orders: orders.data || [], quotes: quotes.data || [] }, error: null }
}

export async function updateOrderAdmin(orderId, changes) {
  if (!supabase) return { data: null, error: commerceConfigurationError() }
  const allowed = {}
  if (changes.status) allowed.status = changes.status
  if (changes.admin_notes !== undefined) allowed.admin_notes = String(changes.admin_notes || '').slice(0, 4000)
  return supabase.from('orders').update(allowed).eq('id', orderId).select(orderFields).single()
}

export async function updateQuoteAdmin(quoteId, changes) {
  if (!supabase) return { data: null, error: commerceConfigurationError() }
  const allowed = {}
  if (changes.status) allowed.status = changes.status
  if (changes.admin_notes !== undefined) allowed.admin_notes = String(changes.admin_notes || '').slice(0, 4000)
  if (Array.isArray(changes.quoted_items)) {
    allowed.quoted_items = changes.quoted_items.slice(0, 40)
    allowed.quoted_once_usd = Number(changes.quoted_once_usd) || 0
    allowed.quoted_monthly_usd = Number(changes.quoted_monthly_usd) || 0
    allowed.quote_valid_until = changes.quote_valid_until || null
    allowed.quote_payment_terms = String(changes.quote_payment_terms || '').slice(0, 300) || null
    allowed.quote_note = String(changes.quote_note || '').slice(0, 1000) || null
    allowed.quoted_at = new Date().toISOString()
  }
  return supabase.from('quote_requests').update(allowed).eq('id', quoteId).select(quoteFields).single()
}

// ---------------------------------------------------------------------------
// Internal operations manual (/ops-manual). Admin-only through RLS; the
// content is never shipped in the site bundle or the public repo.
// ---------------------------------------------------------------------------

const sopFields = 'code, title, category, owner_role, sort_order, body, updated_at'
const SOP_CODE_RE = /^[A-Z]{2,6}-[0-9]{2,3}$/

function cleanList(value, max = 60, length = 1200) {
  return (Array.isArray(value) ? value : [])
    .map(item => String(item ?? '').trim().slice(0, length))
    .filter(Boolean)
    .slice(0, max)
}

/** Normalises one SOP (from the editor or an imported file) to a table row. */
export function normaliseSop(sop) {
  const body = sop?.body && typeof sop.body === 'object' ? sop.body : sop || {}
  const code = String(sop?.code || '').trim().toUpperCase()
  if (!SOP_CODE_RE.test(code)) throw new Error(`"${sop?.code || '(blank)'}" is not a valid code. Use a form like OPS-01.`)
  const title = String(sop?.title || '').trim().slice(0, 160)
  if (!title) throw new Error(`${code} needs a title.`)
  return {
    code,
    title,
    category: String(sop?.category || 'General').trim().slice(0, 60) || 'General',
    owner_role: String(sop?.owner_role || sop?.role || '').trim().slice(0, 60) || null,
    sort_order: Math.max(0, Math.min(9999, Math.floor(Number(sop?.sort_order)) || 0)),
    body: {
      purpose: String(body.purpose || '').trim().slice(0, 2000),
      trigger: String(body.trigger || '').trim().slice(0, 1000),
      timeframe: String(body.timeframe || '').trim().slice(0, 500),
      steps: cleanList(body.steps),
      checks: cleanList(body.checks),
      templates: (Array.isArray(body.templates) ? body.templates : [])
        .map(t => ({ title: String(t?.title || '').trim().slice(0, 160), body: String(t?.body || '').trim().slice(0, 6000) }))
        .filter(t => t.title && t.body)
        .slice(0, 12),
      handoff: cleanList(body.handoff, 30),
      related: cleanList(body.related, 20, 10).map(c => c.toUpperCase()).filter(c => SOP_CODE_RE.test(c)),
    },
  }
}

export async function getOpsSops() {
  if (!supabase) return { data: [], error: configurationError('Operations manual SOPs') }
  const { data, error } = await supabase.from('ops_sops').select(sopFields)
    .order('category').order('sort_order').order('code')
  return { data: data || [], error }
}

export async function saveOpsSop(sop, previousCode) {
  if (!supabase) return { data: null, error: configurationError('Operations manual SOPs') }
  let row
  try {
    row = normaliseSop(sop)
  } catch (error) {
    return { data: null, error }
  }
  // Editing in place: update that row only.
  if (previousCode && previousCode === row.code) {
    return supabase.from('ops_sops').update(row).eq('code', row.code).select(sopFields).single()
  }
  // New SOP or a new code: insert, so a code that is already taken is refused
  // instead of overwriting another SOP. (Replacing on purpose is what Import
  // is for.)
  const result = await supabase.from('ops_sops').insert(row).select(sopFields).single()
  if (result.error?.code === '23505') {
    return { data: null, error: new Error(`${row.code} is already used by another SOP. Choose a different code.`) }
  }
  if (!result.error && previousCode) {
    const { error: deleteError } = await supabase.from('ops_sops').delete().eq('code', previousCode)
    if (deleteError) return { data: result.data, error: new Error(`Saved as ${row.code}, but the old ${previousCode} could not be removed: ${deleteError.message}`) }
  }
  return result
}

export async function deleteOpsSop(code) {
  if (!supabase) return { error: configurationError('Operations manual SOPs') }
  const { error } = await supabase.from('ops_sops').delete().eq('code', code)
  return { error }
}

/** Upserts many SOPs at once (import). Existing codes are replaced. */
export async function importOpsSops(list) {
  if (!supabase) return { count: 0, error: configurationError('Operations manual SOPs') }
  if (!Array.isArray(list) || !list.length) return { count: 0, error: new Error('The file has no SOPs in it.') }
  let rows
  try {
    rows = list.slice(0, 300).map(normaliseSop)
  } catch (error) {
    return { count: 0, error }
  }
  const { error } = await supabase.from('ops_sops').upsert(rows, { onConflict: 'code' })
  return { count: error ? 0 : rows.length, error }
}
