import './ExampleDesigns.css'

// Concept designs that show the range of sites we build. They are examples of
// style, not live client websites, and the captions say so.
const designs = [
  {
    src: '/designs/monk-anna-shop.webp',
    width: 815,
    height: 488,
    title: 'Monk & Anna',
    kind: 'Online shop',
    alt: 'Example online shop design for Monk & Anna showing bags and accessories with prices',
  },
  {
    src: '/designs/fr-homeware.webp',
    width: 659,
    height: 491,
    title: 'F&R',
    kind: 'Brand site, desktop and phone',
    alt: 'Example homeware brand website for F&R shown on a laptop and a phone',
  },
  {
    src: '/designs/lush-aura-wellness.webp',
    width: 569,
    height: 456,
    title: 'Lush Aura',
    kind: 'Service business with bookings',
    alt: 'Example wellness practice website for Lush Aura with a booking button',
  },
]

export default function ExampleDesigns({ id = 'example-designs', title, copy }) {
  return (
    <section className="example-designs" aria-labelledby={id}>
      <div className="container">
        <p className="hm-kicker">Example designs</p>
        <h2 id={id} className="hm-section-title">{title}</h2>
        {copy && <p className="example-designs-copy">{copy}</p>}
        <div className="example-designs-grid">
          {designs.map(design => (
            <figure key={design.title}>
              <img src={design.src} alt={design.alt} width={design.width} height={design.height} loading="lazy" decoding="async" />
              <figcaption>
                <strong>{design.title}</strong>
                <span>{design.kind}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="example-designs-note">Concept designs that show our style. Your site is designed around your own brand.</p>
      </div>
    </section>
  )
}
