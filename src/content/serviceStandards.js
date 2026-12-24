// Public service promises, shown on the SOP Library page. The internal
// operations manual (/ops-manual) and the legal pages must say the same.
// Change a number here and in src/content/legal.js together.
import { graduation } from './legal'
import { tier1 } from '../lib/pricing'
import { QUOTE_VALID_DAYS } from './quoteTerms'

export const standards = {
  replyBusinessDays: 2,
  quoteValidDays: QUOTE_VALID_DAYS,
  smallChangeBusinessDays: 3,
  approvalHours: 48,
  socialCalendarDay: 25,
  cancelNoticeDays: 7,
  coolingOffDays: 7,
  refundBusinessDays: 10,
  graduationNoticeDays: graduation.noticeDays,
  redirectMonths: graduation.redirectMonths,
}

export const standardsList = [
  { label: 'Reply to your quote request or enquiry', value: `Within ${standards.replyBusinessDays} business days` },
  { label: 'Your written quote is valid for', value: `${standards.quoteValidDays} days` },
  { label: 'Small changes to your site', value: `Within ${standards.smallChangeBusinessDays} business days of having everything we need` },
  { label: 'Approving work we send you', value: `Please reply within ${standards.approvalHours} hours. We pause the work until you do` },
  { label: 'Monthly social media calendar', value: `Ready for your approval by the ${standards.socialCalendarDay}th for the next month` },
  { label: 'Website packages', value: 'One round of revisions included' },
  { label: 'Tier 1 changes', value: tier1.allowance },
  { label: 'Cancelling a monthly service', value: `Email us at least ${standards.cancelNoticeDays} days before your billing date` },
  { label: 'Changing your mind', value: `${standards.coolingOffDays}-day cooling-off on online purchases` },
  { label: 'Approved refunds', value: `Paid within ${standards.refundBusinessDays} business days` },
  { label: 'Moving to your own domain', value: `${standards.graduationNoticeDays} days' notice, then a free ${standards.redirectMonths}-month redirect` },
]

export const processSteps = [
  {
    title: 'Ask',
    text: 'Send a quote request, or buy fixed-price items in the shop. You get a reference number straight away.',
    time: 'Instant reference',
  },
  {
    title: 'Get a written quote',
    text: 'We confirm the scope and price in US dollars, with what is included, how long the quote is valid and our key terms.',
    time: `Within ${standards.replyBusinessDays} business days`,
  },
  {
    title: 'Accept and pay',
    text: 'Reply to accept, then pay securely through PayFast. PayFast charges in rand at the rate on the day you pay.',
    time: `Quote valid ${standards.quoteValidDays} days`,
  },
  {
    title: 'Send us your content',
    text: 'We send a short checklist: your logo, text, photos and contact details. Work starts once we have payment and your content.',
    time: 'Checklist the same or next business day',
  },
  {
    title: 'Build and approve',
    text: 'We build on an agreed layout and check it ourselves first. You approve it in writing before anything goes live.',
    time: `Your approval within ${standards.approvalHours} hours`,
  },
  {
    title: 'Go live',
    text: 'Your site goes live on your own Humenera address (yourbusiness.humenera.com), with your email and network listing.',
    time: 'Tested on phone and computer',
  },
  {
    title: 'Ongoing care',
    text: 'Email us changes any time. We tell you what is included in your plan, and price anything extra before we start.',
    time: `Small changes in ${standards.smallChangeBusinessDays} business days`,
  },
  {
    title: 'Move on when you are ready',
    text: 'When you are ready for your own domain, we help you move and point your Humenera address to the new site.',
    time: `${standards.graduationNoticeDays} days' notice`,
  },
]

export const clientChecklist = [
  'Your business name and one line about what you do',
  'Your logo (PNG or SVG), if you have one',
  'Text for each page, or bullet points we can turn into text',
  'Photos you own or have permission to use',
  'Contact details, trading hours and your area (suburb is enough)',
  'One person who approves the work',
  'For social media: team or partner access to your pages',
]
