// Humenera legal pages. Each section is { heading, body: [paragraph | { list: [...] }] }.
// Keep the wording plain. Have a South African attorney review these before
// relying on them, and fill in the registered business details below.
import { contactEmail, contactPhone } from '../lib/site'
import { tier1 } from '../lib/pricing'

export const lastUpdated = '22 December 2026'

// Shown on every legal page. The street address is deliberately not published
// (the premises are residential). Section 43 of the ECT Act expects an address
// for the receipt of legal documents: once a business or virtual-office
// address is available, add it here.
export const businessDetails = [
  ['Trading name', 'Humenera'],
  ['Location', 'Fourways, Sandton, Johannesburg, South Africa'],
  ['Email', contactEmail],
  ['Phone / WhatsApp', contactPhone],
  ['Website', 'www.humenera.com'],
  ['Legal notices', `Send to ${contactEmail}. A postal address for service of legal documents is provided on written request.`],
]

/** How a Tier 1 customer moves to their own domain. Used by the Terms and the pricing FAQ. */
export const graduation = {
  noticeDays: 30,
  redirectMonths: 3,
}

export const legalPages = {
  terms: {
    title: 'Terms of Service',
    intro: 'These terms apply when you buy from, request a quote from, or use services provided by Humenera. By placing an order or accepting a quote, you agree to them.',
    sections: [
      {
        heading: '1. Who we are',
        body: [
          'Humenera provides business services, websites and digital solutions, and hosts businesses on Humenera subdomains (for example yourbusiness.humenera.com) so they can get online without buying their own domain. "We" and "us" mean Humenera; "you" means the person or business buying or using our services.',
        ],
      },
      {
        heading: '2. Prices and currency',
        body: [
          'All Humenera prices are quoted in United States dollars (USD).',
          'Online payments are processed by PayFast, which charges in South African rand (ZAR). At checkout we convert the USD amount to ZAR at the exchange rate shown to you before you pay. The ZAR amount PayFast charges is the amount you pay; your bank may add its own foreign-transaction or card fees.',
          'For monthly services, the monthly ZAR amount is fixed at the exchange rate on the day you subscribe. We may adjust monthly prices to reflect exchange-rate changes or price changes, with at least 30 days\' written notice. You may cancel before a change takes effect.',
          'Third-party costs are not included unless we say so in writing. These include domain registrations, advertising spend, paid plugins or software, payment-gateway and transaction fees, and stock images.',
        ],
      },
      {
        heading: '3. Orders, quotes and scope',
        body: [
          'Fixed-price items in our shop can be paid for online. Items shown with a "from" price, and anything not listed, need a written quote first. A quote is valid for 14 days unless it says otherwise.',
          'Each service covers the scope described on the item in our shop or pricing page, or in your quote. Unless stated otherwise:',
          {
            list: [
              'Website packages include one round of revisions and use an agreed layout.',
              'You supply final text, images, logos and other content, and confirm you have the right to use them.',
              'Hosting is not included in the Essential, Professional or Business packages. Add Tier 1 Starter or a hosting plan.',
              'Work outside the agreed scope is quoted separately and only done once you approve it.',
            ],
          },
          'We start work after payment is confirmed (or after the deposit or approval set out in your quote) and once we have the information we need from you. Timelines depend on you providing content and feedback promptly.',
        ],
      },
      {
        heading: '4. Tier 1 Starter',
        body: [
          `Tier 1 Starter is an entry-level offer: a one-page starter website on a Humenera subdomain with one email address. It costs $${tier1.setupUsd} once-off for setup plus $${tier1.monthlyUsd} per month. The setup fee is waived if you choose the ${tier1.commitmentMonths}-month plan.`,
          {
            list: [
              `Included changes: ${tier1.allowance} The allowance does not renew monthly or yearly, and it is not 10 changes plus 10 hours.`,
              'After the allowance is used, all further changes, updates, maintenance and support are charged at our listed rates or as quoted, and approved before work begins.',
              `The $${tier1.monthlyUsd} monthly fee covers use of the Humenera subdomain and one email address only. It is not a design or maintenance fee.`,
              `${tier1.commitmentMonths}-month plan: you agree to ${tier1.commitmentMonths} consecutive monthly payments. If you cancel before the end of the ${tier1.commitmentMonths} months, the waived setup fee of $${tier1.setupUsd} becomes payable.`,
              tier1.excludes,
            ],
          },
        ],
      },
      {
        heading: '5. Subdomains and hosting',
        body: [
          'The humenera.com domain and all its subdomains belong to Humenera. We give you the right to use your subdomain while your account is active and paid up. A subdomain cannot be transferred, sold or kept after the service ends.',
          'We may refuse or change a subdomain name that is misleading, offensive, infringes someone else\'s rights, or could be confused with another business.',
          'Your use of a Humenera subdomain, website or email is also subject to our Acceptable Use Policy.',
          'If you later buy your own domain, section 6 explains how to move your website to it.',
        ],
      },
      {
        heading: '6. Moving to your own domain',
        body: [
          'When your business is ready for its own domain, we help you move. There is no penalty for growing.',
          {
            list: [
              `Notice: tell us in writing (email is fine) at least ${graduation.noticeDays} days before you want the move to happen.`,
              'Your domain: you buy the domain in your own name (or we register it for you as a third-party cost). The domain is yours.',
              'Migration: we quote to move your website and email to the new domain. You approve the quote before any work starts.',
              'Hosting: you can host your site with Humenera on your own domain (see Website hosting in our shop), or take it to another provider. If you leave, we give you an export of your website files and content.',
              `What stops: your Tier 1 subscription (the $${tier1.monthlyUsd}/month subdomain and email fee) is cancelled once your site is live on the new domain. It ends at the end of the month you have already paid for, and there are no further debits.`,
              `Redirect: your Humenera subdomain points visitors to your new domain for ${graduation.redirectMonths} months at no charge. After that the subdomain is released.`,
              `12-month plan: if you move before the 12 months have ended, the $${tier1.setupUsd} setup fee is waived as long as you move with Humenera (a paid migration or a Humenera hosting plan). If you leave Humenera altogether before the 12 months have ended, the $${tier1.setupUsd} setup fee applies.`,
              'Other monthly services (for example social media management or SEO) are not affected unless you ask to cancel them too.',
            ],
          },
        ],
      },
      {
        heading: '7. Monthly services and cancellation',
        body: [
          'Monthly services are billed in advance by PayFast on the same day each month and continue until cancelled. The first month is paid at checkout.',
          'You can cancel a monthly service by emailing us at least 7 days before your next billing date. Cancellation stops future payments; we do not refund part-months. Commitments described in section 4 still apply. Moving to your own domain is covered by section 6.',
          'If a monthly payment fails, we will let you know. If it is still unpaid 14 days after the due date, we may suspend the service until payment is made, and may end it after 30 days.',
        ],
      },
      {
        heading: '8. Your responsibilities',
        body: [
          'You are responsible for the content you give us or publish through our services, and for making sure it is accurate, lawful and yours to use. You will give us the information, access and approvals we reasonably need, and keep your login details safe.',
        ],
      },
      {
        heading: '9. Ownership of work',
        body: [
          'Once you have paid in full, you own the final designs, logos and content we create specifically for you. We keep ownership of our templates, code libraries, tools and know-how, and give you a lasting licence to use them for your own business website, including after you move to your own domain or another provider. You may not resell or redistribute our templates. We may show completed work in our portfolio unless you ask us not to in writing.',
        ],
      },
      {
        heading: '10. Refunds',
        body: ['Refunds and cancellations are covered by our Refund & Cancellation Policy, which forms part of these terms.'],
      },
      {
        heading: '11. Liability',
        body: [
          'We provide our services with reasonable care and skill. Except where the law does not allow it, we are not liable for indirect or consequential loss (such as loss of profit or data), for third-party services and outages (for example hosting providers, PayFast, social platforms or email providers), or for content you supply. Our total liability for any claim is limited to the amount you paid us for the service concerned in the 12 months before the claim.',
          'Nothing in these terms limits rights you have under the Consumer Protection Act 68 of 2008 or the Electronic Communications and Transactions Act 25 of 2002, where those Acts apply.',
        ],
      },
      {
        heading: '12. Changes and governing law',
        body: [
          'We may update these terms. The version published on the date of your order or quote applies to that order. These terms are governed by the laws of the Republic of South Africa.',
          `Questions or complaints: ${contactEmail}. We aim to respond within two business days.`,
        ],
      },
    ],
  },

  privacy: {
    title: 'Privacy Policy',
    intro: 'This policy explains how Humenera collects and uses personal information, in line with the Protection of Personal Information Act 4 of 2013 (POPIA).',
    sections: [
      {
        heading: '1. Responsible party',
        body: [
          `Humenera is the responsible party for personal information collected through www.humenera.com and our services. Contact our Information Officer at ${contactEmail}.`,
        ],
      },
      {
        heading: '2. What we collect',
        body: [
          {
            list: [
              'Contact details you give us: name, email address, phone or WhatsApp number and business name.',
              'Order and quote details: the services you choose, your messages and notes, amounts, and our order and quote references.',
              'Payment information from PayFast: payment status, amounts and PayFast reference numbers. We never receive or store your card or bank details. These are handled by PayFast.',
              'Content you send us for your website or other work.',
              'Basic technical information that web servers log automatically, such as IP address and browser type.',
            ],
          },
        ],
      },
      {
        heading: '3. Why we use it',
        body: [
          {
            list: [
              'To answer enquiries and prepare quotes (with your consent, and to take steps you request before a contract).',
              'To process orders and payments and deliver the services you bought (to perform our contract with you).',
              'To keep financial records and meet legal and tax obligations.',
              'To prevent fraud and abuse of our services (our legitimate interest).',
            ],
          },
          'We do not sell your personal information. We will only send you marketing if you agree, and you can opt out at any time.',
        ],
      },
      {
        heading: '4. Who we share it with',
        body: [
          'We share personal information only with service providers who help us run Humenera, under obligations to keep it secure and confidential:',
          {
            list: [
              'PayFast (South Africa) - payment processing.',
              'Supabase - secure database hosting for enquiries, quotes and orders.',
              'Vercel - website hosting.',
              'FormSubmit - forwards notification emails to our inbox.',
              'Google Fonts - delivers the website\'s fonts, which means your browser connects to Google.',
            ],
          },
          'Some of these providers store data on servers outside South Africa. Where that happens, we rely on providers that are bound by data-protection laws or agreements giving a level of protection similar to POPIA (section 72).',
          'We may also disclose information where the law requires it.',
        ],
      },
      {
        heading: '5. Cookies and local storage',
        body: [
          'We do not use advertising or tracking cookies. Your browser stores your cart on your own device (local storage) so it survives a page reload, and remembers if you have already seen an announcement. You can clear these at any time in your browser settings.',
        ],
      },
      {
        heading: '6. How long we keep it',
        body: [
          'Enquiries and unaccepted quotes are kept for up to 2 years. Order and payment records are kept for at least 5 years to meet tax and accounting requirements. After that, information is deleted or anonymised.',
        ],
      },
      {
        heading: '7. Security',
        body: [
          'We use encrypted connections (HTTPS), access controls limited to authorised Humenera staff, and providers with recognised security practices. No system is perfectly secure; if a breach affects your information we will notify you and the Information Regulator as POPIA requires.',
        ],
      },
      {
        heading: '8. Your rights',
        body: [
          'You may ask us to confirm what personal information we hold about you, and to correct, update or delete it. You may object to processing based on our legitimate interests, and withdraw consent at any time. Email us and we will respond within 30 days.',
          'If you are not satisfied with our response, you may complain to the Information Regulator of South Africa: https://inforegulator.org.za.',
        ],
      },
      {
        heading: '9. Changes',
        body: ['We may update this policy. The date at the top shows when it last changed.'],
      },
    ],
  },

  refunds: {
    title: 'Refund & Cancellation Policy',
    intro: 'We want you to be happy with what you buy. This policy explains when you can cancel and how refunds work.',
    sections: [
      {
        heading: '1. Cooling-off period',
        body: [
          'Under section 44 of the Electronic Communications and Transactions Act, you may cancel an online purchase within 7 days of payment without giving a reason. You get a full refund, less any third-party costs already paid on your behalf and approved by you.',
          'This right does not apply to services that we have started, with your agreement, before the 7 days have ended (section 42). When you ask us to start work straight away, we will tell you that this affects your cooling-off right.',
        ],
      },
      {
        heading: '2. Once-off services',
        body: [
          {
            list: [
              'Before work has started: full refund.',
              'After work has started: we refund the value of work not yet done, and keep payment for work completed and any third-party costs incurred.',
              'Completed and delivered work is not refundable, but we will fix anything that does not match the agreed scope at no charge.',
            ],
          },
        ],
      },
      {
        heading: '3. Monthly services and subscriptions',
        body: [
          'You can cancel a monthly service at any time by emailing us at least 7 days before your next billing date. Your service continues until the end of the month you have paid for. We do not refund part-months.',
          `Tier 1 Starter ${tier1.commitmentMonths}-month plan: cancelling before the ${tier1.commitmentMonths} months have ended means the waived setup fee ($${tier1.setupUsd}) becomes payable, unless you are moving to your own domain with Humenera (see Terms of Service, section 6).`,
          `Moving to your own domain: give ${graduation.noticeDays} days' written notice. Your Tier 1 subscription stops at the end of the month you have paid for once your new site is live. There is no refund for the current month.`,
        ],
      },
      {
        heading: '4. How refunds are paid',
        body: [
          'Approved refunds are paid back through PayFast to the original payment method, normally within 10 business days of approval.',
          'Because you paid in South African rand, refunds are made in rand. We refund the rand amount originally charged for the refunded items, not a re-converted USD amount. Your bank\'s fees and exchange differences are outside our control.',
          'Third-party costs (for example advertising spend, domain registrations or paid software) are refundable only if the provider refunds us.',
        ],
      },
      {
        heading: '5. How to cancel or ask for a refund',
        body: [
          `Email ${contactEmail} with your order reference (it starts with HUM-). We will confirm receipt within two business days.`,
        ],
      },
    ],
  },

  'acceptable-use': {
    title: 'Acceptable Use Policy',
    intro: 'This policy applies to every website, page, email address and listing hosted on a Humenera subdomain or in the Humenera Business Network. It protects you, other businesses on our platform, and the people who visit them.',
    sections: [
      {
        heading: '1. What you may not do',
        body: [
          'You may not use a Humenera subdomain, website, email address or listing to publish, send or link to anything that:',
          {
            list: [
              'is illegal in South Africa or where you operate, or promotes illegal activity;',
              'is fraudulent, deceptive or a scam, including phishing pages and fake shops;',
              'impersonates another person, business or brand, or misleads people about who you are;',
              'infringes copyright, trademarks or other intellectual property;',
              'contains malware, or attempts to hack, overload or misuse any system;',
              'is sexually explicit, or exploits or harms children in any way;',
              'promotes hate speech, violence, harassment or discrimination as defined in South African law;',
              'sells prohibited or restricted goods (such as weapons, drugs or counterfeit products);',
              'sends spam or unsolicited bulk messages, or uses bought or scraped mailing lists;',
              'collects personal information without a lawful basis under POPIA.',
            ],
          },
        ],
      },
      {
        heading: '2. Fair use',
        body: [
          'Tier 1 Starter and hosting plans are for normal small-business websites and email. You may not use them for file storage or distribution, very high-traffic applications, or anything that degrades service for other businesses. If your usage outgrows your plan, we will suggest an upgrade.',
        ],
      },
      {
        heading: '3. Your business information',
        body: [
          'Business Network listings and websites must describe a real business accurately, including correct contact details, prices and terms of sale. If you sell online, you are responsible for meeting consumer-protection requirements for your own customers.',
        ],
      },
      {
        heading: '4. What we may do',
        body: [
          'If we believe this policy has been breached, we may remove content, suspend a subdomain, email address or listing, or end the service. Where possible we will contact you first and give you a chance to fix the problem. We may act immediately for serious or illegal matters, and may report them to the authorities. Fees already paid are not refunded when a service is ended for a breach.',
        ],
      },
      {
        heading: '5. Reporting abuse',
        body: [
          `To report content on a Humenera subdomain, email ${contactEmail} with the address of the page and a description of the problem. We review reports promptly.`,
        ],
      },
    ],
  },
}
