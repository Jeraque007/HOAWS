# Humenera website

Humenera puts businesses online on a Humenera subdomain (`yourbusiness.humenera.com`), so they don't have to buy a domain. It also sells business services, digital solutions and resources. **All prices are in US dollars.** Card payments go through PayFast, which charges in rand at the live exchange rate.

React + Vite, prerendered per route, deployed on Vercel. Serverless functions live in `api/`, and the data is in Supabase.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # site only; /api is not served by Vite
npx vercel dev               # site + /api functions (needs the Vercel CLI and a linked project)
npm run build                # client build + prerender every route into dist/
```

## Prices and the catalogue

`src/data/catalogue.js` is **generated** from `private/Humenera_South_Africa_Pricing_Review_UPDATED.xlsx` (its "Original USD" column). Don't edit it by hand. After changing the workbook:

```bash
python scripts/catalogue-from-xlsx.py
```

Tier 1 Starter ($35 setup or free with 12 months, plus $5/month) and the pricing rules live in `src/lib/pricing.js`. The browser and `api/checkout.js` share that file, so the amount charged is always recomputed on the server.

## Images and video

- Example website designs: `public/designs/*.webp` (shown on Digital Solutions and Business Network by `src/components/ExampleDesigns.jsx`). Source PNGs are in `brand-source/`.
- Digital card: `public/brand/business-card.webp` (front), `public/brand/card-qr.svg` (back, links to `/digital-card`), `public/brand/og-card.jpg` (share image).
- Home page video: put the file at `public/media/humenera-showcase.mp4` (H.264 video, AAC or no audio, 1280x720 or 1920x1080, ideally under 8 MB and 15 to 45 seconds). It plays muted when scrolled into view. Until the file exists, the section shows a still image.

## SOP Library and operations manual

- **Public SOP Library** (`/sop-library`): how Humenera works (process, service standards, what clients need to send) plus free guides. The timeframes come from `src/content/serviceStandards.js`, which reads the policy values in `src/content/legal.js` and `src/content/quoteTerms.js`. Change a promise there, not in the page.
- **Internal operations manual** (`/ops-manual`, admin login): roles, procedures and email templates. **This GitHub repository is public**, so the manual's content is not in the code. It lives in the Supabase table `ops_sops` (run `supabase/ops-manual.sql`) and is loaded with **Import file** from `private/ops-manual.json`, which is git-ignored and stays on your computer. Use **Export file** for backups and **Print all** for a PDF copy.

## Shop, checkout and quotes

| Piece | Where |
| --- | --- |
| Shop, cart, quote, checkout result pages | `src/pages/Shop.jsx`, `Cart.jsx`, `Quote.jsx`, `CheckoutResult.jsx` |
| Cart state (saved in localStorage) | `src/lib/cart.jsx` |
| Live USD to ZAR rate | `api/fx.js`, which uses `api/_lib/fx.js` (open.er-api.com, falling back to the ECB rate) |
| Create order + signed PayFast form | `api/checkout.js` |
| PayFast payment notifications (ITN) | `api/payfast-notify.js` |
| Order status for the thank-you page | `api/order-status.js` |
| Admin: orders and quote requests | `/orders/admin` (same login as `/reviews/admin`) |
| Contact and quote forms: save, then email Humenera and the sender | `api/request.js` |
| Email templates and sending (Purelymail) | `api/_lib/email.js` |
| Database tables and RLS | `supabase/commerce.sql` |

### Sending a quote

In `/orders/admin`, open a quote request and choose **Prepare quote**. Prices start from the catalogue; edit them, add lines, set the valid-until date (14 days by default) and payment terms, then **Save quote** (marks the request as quoted). **Print / save PDF** produces a one-page quote with the key terms (prices and PayFast, validity, scope, cooling-off, refunds, cancellations, moving to your own domain) and links to the full policies. **Copy email text** gives the same content as plain text. The terms summary lives in `src/content/quoteTerms.js`; keep it in step with `src/content/legal.js`.

The automatic reply customers get after sending a request (in `api/_lib/email.js`) also lists the key terms and links.

Checkout charges the once-off total plus the first month of any monthly items. If the cart has monthly items, PayFast also creates a monthly subscription for the monthly total, fixed in rand at that day's rate.

### Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Notes |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Public; used by the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Used by `api/` to write orders. Never prefix it with `VITE_` |
| `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`, `PAYFAST_PASSPHRASE` | From PayFast → Settings → Integration |
| `PAYFAST_MODE` | `sandbox` (default) or `live` |
| `DIGITAL_HUMENERA_COM_EMAIL_SETUP` | **Server only.** Password of the `digital@humenera.com` mailbox (Purelymail). If the mailbox password changes, update it here and redeploy |
| `SITE_URL` | Optional. Set it to `https://www.humenera.com` in Production so PayFast return URLs always use the main domain |

### Supabase setup (SQL Editor, in this order)

1. `supabase/reviews.sql` (creates `review_admins`, used for every admin page)
2. `supabase/setup-admin.sql` (grants your login admin access)
3. `supabase/commerce.sql` (orders, payments and quote requests)

Emails come from the website, not the database. If one fails, the request is still saved and shown in `/orders/admin`, and the reason is in the Vercel function logs. `supabase/turn-off-formsubmit.sql` removes the older FormSubmit emails from an existing database.

### Going live with PayFast

1. Test the whole flow on a deployment using the **sandbox** credentials. PayFast must be able to reach `/api/payfast-notify`, so turn off Vercel Deployment Protection for that deployment, or test on the production domain.
2. Replace the three `PAYFAST_*` values with your live merchant details, set `PAYFAST_MODE=live`, then redeploy.
3. Make sure the passphrase set in your PayFast account matches `PAYFAST_PASSPHRASE` exactly.
