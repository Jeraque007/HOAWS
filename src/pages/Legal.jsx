import { Link } from 'react-router-dom'
import { businessDetails, lastUpdated, legalPages } from '../content/legal'
import { legalNavItems } from '../lib/site'
import './Legal.css'

export default function Legal({ page }) {
  const content = legalPages[page]
  if (!content) return null

  return (
    <main className="legal-page">
      <section className="hm-hero legal-hero">
        <div className="container">
          <p className="hm-kicker">Legal</p>
          <h1>{content.title}</h1>
          <p className="hm-hero-lead">Last updated {lastUpdated}</p>
        </div>
      </section>

      <div className="container legal-layout">
        <nav className="legal-nav" aria-label="Legal pages">
          {legalNavItems.map(([label, path]) => (
            <Link key={path} to={path} aria-current={path === `/${page}` ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>

        <article className="legal-body">
          <p className="legal-intro">{content.intro}</p>
          {content.sections.map(section => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.body.map((block, index) => (
                typeof block === 'string'
                  ? <p key={index}>{block}</p>
                  : <ul key={index}>{block.list.map(item => <li key={item}>{item}</li>)}</ul>
              ))}
            </section>
          ))}

          <section className="legal-details">
            <h2>Contact details</h2>
            <dl>
              {businessDetails.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </section>
        </article>
      </div>
    </main>
  )
}
