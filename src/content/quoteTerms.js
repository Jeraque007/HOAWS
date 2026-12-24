// Short terms printed on every quote Humenera sends. They summarise the full
// Terms of Service and Refund & Cancellation Policy (src/content/legal.js) and
// must stay in step with them.
import { graduation } from './legal'
import { tier1 } from '../lib/pricing'

export const QUOTE_VALID_DAYS = 14

export const defaultPaymentTerms = 'Full payment before work starts, unless we agree otherwise in writing.'

export const quoteTerms = [
  {
    heading: 'Prices and payment',
    text: 'All prices are in US dollars. Card and EFT payments are processed by PayFast in South African rand at the exchange rate shown on the day you pay. Your bank may add its own fees.',
  },
  {
    heading: 'Validity',
    text: 'This quote is valid until the date shown. After that, prices and availability may change and we will confirm them again before starting.',
  },
  {
    heading: 'Scope',
    text: 'The quote covers only the items listed. Extra pages, features or changes outside this scope are quoted separately before any work is done.',
  },
  {
    heading: 'Cooling-off',
    text: 'You may cancel an online purchase within 7 days of payment for a full refund, unless you asked us to start the work within those 7 days (Electronic Communications and Transactions Act, sections 42 and 44).',
  },
  {
    heading: 'Once-off work',
    text: 'Cancel before work starts: full refund. After work starts: we refund the value of work not yet done. Delivered work is not refundable, but we fix anything that does not match the agreed scope at no charge.',
  },
  {
    heading: 'Monthly services',
    text: `Cancel by email at least 7 days before your next billing date. The service runs to the end of the paid month; part-months are not refunded. On the ${tier1.commitmentMonths}-month Tier 1 plan, cancelling early makes the waived $${tier1.setupUsd} setup fee payable.`,
  },
  {
    heading: 'Moving to your own domain',
    text: `Give ${graduation.noticeDays} days' written notice. Your subscription stops at the end of the paid month once your new site is live, and your Humenera address redirects to the new domain for ${graduation.redirectMonths} months at no charge. The early-exit fee is waived if you move with Humenera.`,
  },
  {
    heading: 'Refunds',
    text: 'Approved refunds are paid in rand through PayFast to the original payment method, normally within 10 business days.',
  },
]

export const quoteTermsLinks = [
  { label: 'Terms of Service', path: '/terms' },
  { label: 'Refund & Cancellation Policy', path: '/refunds' },
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Acceptable Use Policy', path: '/acceptable-use' },
]
