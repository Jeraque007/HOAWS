import nodemailer from 'nodemailer'

/**
 * Emails sent from Humenera's own mailbox (Purelymail). Server-side only.
 * The mailbox password lives in Vercel as DIGITAL_HUMENERA_COM_EMAIL_SETUP;
 * it is never logged and never reaches the browser.
 */
const MAILBOX = 'digital@humenera.com'
const FROM = { name: 'Humenera', address: MAILBOX }
const SITE = 'https://www.humenera.com'
const SEND_LIMIT_MS = 9000

let transport

function getTransport() {
  const pass = (process.env.DIGITAL_HUMENERA_COM_EMAIL_SETUP || '').trim()
  if (!pass) return null
  transport ||= nodemailer.createTransport({
    host: 'smtp.purelymail.com',
    port: 465,
    secure: true,
    auth: { user: MAILBOX, pass },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000,
  })
  return transport
}

/** Sends one email. Never throws: a mail problem must not lose a request. */
async function send(label, message) {
  const mailer = getTransport()
  if (!mailer) {
    console.error(`email ${label}: DIGITAL_HUMENERA_COM_EMAIL_SETUP is not set`)
    return false
  }
  let timer
  try {
    await Promise.race([
      mailer.sendMail({ from: FROM, ...message }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timed out')), SEND_LIMIT_MS) }),
    ])
    return true
  } catch (error) {
    console.error(`email ${label}: failed`, error.code || '', error.responseCode || '', error.message)
    return false
  } finally {
    clearTimeout(timer)
  }
}

const esc = value => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const oneLine = value => String(value ?? '').replace(/\s+/g, ' ').trim()
const usd = value => `$${Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const zar = value => `R${Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/**
 * Anyone can type someone else's address into a public form, so the copy sent
 * to that address never carries links the visitor typed.
 */
export const withoutLinks = value => String(value ?? '')
  .replace(/(?:https?:\/\/|www\.)\S+/gi, '[link removed]')
  .replace(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/\S*)?/gi, '[link removed]')

function itemLines(items) {
  return (Array.isArray(items) ? items : []).map(item => {
    const price = item.price || [
      Number(item.once_usd) ? usd(item.once_usd) : '',
      Number(item.monthly_usd) ? `${usd(item.monthly_usd)}/month` : '',
    ].filter(Boolean).join(' + ')
    return `${Number(item.qty) || 1} x ${oneLine(item.name || item.id)}${price ? ` (${oneLine(price)})` : ''}`
  })
}

/** One branded layout, returned as both HTML and plain text. */
function layout({ heading, intro, rows, sections = [], footer }) {
  const shown = rows.filter(([, value]) => value)
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#f3f5fb;font-family:Manrope,Segoe UI,Arial,sans-serif;color:#17203d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5fb"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e1e6f3;border-radius:14px">
<tr><td style="padding:22px 28px;border-bottom:1px solid #e8ecf6"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td><img src="${SITE}/brand/logo-512.png" width="40" height="40" alt="" style="display:block;border:0"></td>
<td style="padding-left:12px;font-size:22px;font-weight:800;color:#17203d">Humenera</td></tr></table></td></tr>
<tr><td style="padding:26px 28px 8px"><h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#17203d">${esc(heading)}</h1>
${intro.map(p => `<p style="margin:0 0 12px;font-size:15px;line-height:1.6">${esc(p)}</p>`).join('')}</td></tr>
<tr><td style="padding:6px 28px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e8ecf6">
${shown.map(([label, value]) => `<tr><td valign="top" width="34%" style="padding:10px 10px 10px 0;border-bottom:1px solid #e8ecf6;font-size:13px;color:#5f6b86">${esc(label)}</td><td valign="top" style="padding:10px 0;border-bottom:1px solid #e8ecf6;font-size:14px;line-height:1.55;word-break:break-word">${esc(value).replace(/\r?\n/g, '<br>')}</td></tr>`).join('')}
</table></td></tr>
${sections.map(s => `<tr><td style="padding:8px 28px 10px"><h2 style="margin:0 0 8px;font-size:16px;color:#17203d">${esc(s.heading)}</h2><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6;color:#3d4866">${s.points.map(p => `<li style="margin-bottom:5px">${esc(p)}</li>`).join('')}</ul></td></tr>`).join('')}
<tr><td style="padding:18px 28px 24px;font-size:13px;line-height:1.6;color:#5f6b86">${footer.map(esc).join('<br>')}
<br><a href="${SITE}/terms" style="color:#2f45b8">Terms</a> &middot; <a href="${SITE}/refunds" style="color:#2f45b8">Refunds and cancellations</a> &middot; <a href="${SITE}/privacy" style="color:#2f45b8">Privacy</a></td></tr>
</table></td></tr></table></body></html>`
  const text = [
    heading, '', ...intro.flatMap(p => [p, '']),
    ...shown.map(([label, value]) => `${label}: ${String(value).includes('\n') ? `\n${value}` : value}`),
    ...sections.flatMap(s => ['', s.heading, ...s.points.map(p => `- ${p}`)]),
    '', ...footer,
    `Terms: ${SITE}/terms`, `Refunds and cancellations: ${SITE}/refunds`, `Privacy: ${SITE}/privacy`,
  ].join('\n')
  return { html, text }
}

const customerFooter = [
  'Questions? Reply to this email or WhatsApp +27 74 014 5161.',
  'Humenera, Fourways, Sandton, South Africa',
]
const adminFooter = [`Manage this at ${SITE}/orders/admin`]

/** Builds the notification to Humenera and the confirmation to the sender. */
export function requestEmails(request) {
  const isQuote = request.kind === 'quote'
  const what = isQuote ? 'quote request' : 'enquiry'
  const details = clean => [
    ['Reference', request.reference],
    ['Name', clean(request.name)],
    ['Email', request.email],
    ['Phone', clean(request.phone)],
    ['Business', clean(request.business_name)],
    ['Topic', clean(request.topic)],
    ['Support level', request.support_level],
    ['Budget', clean(request.budget)],
    ['Items', itemLines(request.items).map(clean).join('\n')],
    ['Indicative once-off', Number(request.indicative_once_usd) ? usd(request.indicative_once_usd) : ''],
    ['Indicative monthly', Number(request.indicative_monthly_usd) ? `${usd(request.indicative_monthly_usd)}/month` : ''],
    ['Message', clean(request.message)],
  ]
  const same = value => String(value ?? '')
  return {
    admin: {
      to: MAILBOX,
      replyTo: request.email,
      subject: `New ${what} ${request.reference} - ${oneLine(request.name)}`,
      ...layout({
        heading: `New ${what}`,
        intro: ['Press Reply to answer the customer directly. We promise a reply within two business days.'],
        rows: details(same),
        footer: adminFooter,
      }),
    },
    customer: {
      to: request.email,
      replyTo: MAILBOX,
      subject: `We received your ${what} - ${request.reference}`,
      headers: { 'Auto-Submitted': 'auto-replied' },
      ...layout({
        heading: `We received your ${what}`,
        intro: [
          `Hi ${oneLine(withoutLinks(request.name))}, thank you for contacting Humenera.`,
          isQuote
            ? 'We will reply within two business days with a written quote. It will list the items and prices, how long the quote is valid and our key terms.'
            : 'We will reply within two business days. Here is a copy of what you sent us.',
        ],
        rows: details(withoutLinks),
        sections: isQuote ? [{
          heading: 'Good to know before you decide',
          points: [
            'All prices are in US dollars. PayFast charges in South African rand at the exchange rate on the day you pay.',
            'You may cancel an online purchase within 7 days of payment for a full refund, less approved third-party costs.',
            'Once-off work: full refund before work starts. After that, we refund the value of work not yet done.',
            'Monthly services: cancel by email at least 7 days before your next billing date. Part-months are not refunded.',
            "Moving to your own domain: give 30 days' notice. Your Humenera address redirects to it for 3 months at no charge.",
          ],
        }] : [],
        footer: ['If you did not send this request, you can ignore this email.', ...customerFooter],
      }),
    },
  }
}

/** Builds the paid-order emails. `test` marks PayFast sandbox orders. */
export function orderEmails(order, { test = false } = {}) {
  const tag = test ? '[TEST] ' : ''
  const testNote = test ? ['This is a PayFast test order. No real money was charged.'] : []
  const common = [
    ['Reference', order.reference],
    ['Items', itemLines(order.items).join('\n')],
    ['Paid today', `${usd(order.due_today_usd)} (${zar(order.initial_zar)} at R${Number(order.fx_rate)} to the dollar)`],
    ['Monthly payment', order.is_subscription ? `${usd(order.monthly_usd)}/month (${zar(order.recurring_zar)}/month through PayFast)` : ''],
    ['Minimum term', order.commitment_months ? `${order.commitment_months} months` : ''],
    ['PayFast payment', order.payfast_payment_id],
  ]
  return {
    admin: {
      to: MAILBOX,
      replyTo: order.customer_email,
      subject: `${tag}Order paid ${order.reference} - ${usd(order.due_today_usd)}`,
      ...layout({
        heading: `${tag}Order paid`,
        intro: [...testNote, 'Press Reply to contact the customer directly.'],
        rows: [
          ...common,
          ['Customer', `${order.customer_first_name} ${order.customer_last_name}`],
          ['Email', order.customer_email],
          ['Phone', order.customer_phone],
          ['Business', order.business_name],
          ['Notes', order.notes],
        ],
        footer: adminFooter,
      }),
    },
    customer: {
      to: order.customer_email,
      replyTo: MAILBOX,
      subject: `${tag}Order confirmed - ${order.reference}`,
      headers: { 'Auto-Submitted': 'auto-generated' },
      ...layout({
        heading: `${tag}Your order is confirmed`,
        intro: [
          ...testNote,
          `Hi ${oneLine(order.customer_first_name)}, thank you for your order. We have received your payment.`,
          'We will contact you within two business days to gather what we need and schedule the work. PayFast sends its own payment receipt separately.',
        ],
        rows: common,
        sections: [{
          heading: 'Cancellations and refunds',
          points: [
            'You may cancel an online purchase within 7 days of payment for a full refund, less approved third-party costs.',
            'Once-off work: full refund before work starts. After that, we refund the value of work not yet done.',
            ...(order.is_subscription ? ['Monthly services: cancel by email at least 7 days before your next billing date. Part-months are not refunded.'] : []),
          ],
        }],
        footer: customerFooter,
      }),
    },
  }
}

/** Sends both emails at once and says which were accepted for delivery. */
export async function sendPair(reference, { admin, customer }, { includeCustomer = true } = {}) {
  const [adminSent, customerSent] = await Promise.all([
    send(`${reference} admin`, admin),
    includeCustomer ? send(`${reference} customer`, customer) : false,
  ])
  return { adminSent, customerSent }
}
