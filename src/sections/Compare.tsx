import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { CARTON, PACKS, perGlass, rupees } from '../lib/product';

interface Row {
  brand: string;
  format: string;
  pack: string;
  /** Rupees per glass or cup; null where the maker does not say how many it makes. */
  glass: number | null;
  glassNote?: string;
  effort: string;
  ours?: boolean;
}

const six = CARTON;
const single = PACKS.find((p) => p.id === 'single')!;

/** Indicative Indian retail prices from brand and grocery listings, checked December 2026. */
const ROWS: Row[] = [
  {
    brand: 'Flipside',
    format: 'Twist-apart ball: Coorg Arabica concentrate + flavour shot',
    pack: `${six.count} balls · ${rupees(six.price)} (single ${rupees(single.price)})`,
    glass: perGlass(six),
    effort: 'Twist, pour, stir. 30 seconds',
    ours: true,
  },
  {
    brand: 'Blue Tokai Drop',
    format: 'Coffee concentrate sachets',
    pack: '5 × 20 ml · ₹250',
    glass: 50,
    effort: 'Tear, pour, add milk',
  },
  {
    brand: 'Sleepy Owl',
    format: 'Cold brew steep bags',
    pack: '3 bags · ₹300',
    glass: null,
    glassNote: 'Varies by dilution',
    effort: 'Steep overnight, then strain',
  },
  {
    brand: 'Rage Coffee',
    format: 'Flavoured instant coffee',
    pack: '50 g jar · ₹349',
    glass: 14,
    glassNote: 'about 2 g a cup',
    effort: 'Spoon, dissolve, flavour is pre-mixed',
  },
  {
    brand: 'Nescafé RTD',
    format: 'Ready-to-drink cold coffee',
    pack: '180 ml · ₹45',
    glass: 45,
    effort: 'Open and drink, fixed sweetness',
  },
  {
    brand: 'Café cold coffee',
    format: 'Flavoured iced latte, metro café',
    pack: 'One glass',
    glass: 300,
    glassNote: 'typical ₹250–350',
    effort: 'A trip out',
  },
];

const BARS = ROWS.filter((r) => r.glass !== null).sort((a, b) => a.glass! - b.glass!);
const MAX = Math.max(...BARS.map((b) => b.glass!));

export function Compare() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
        const mm = gsap.matchMedia();
        mm.add(MQ, (ctx) => {
          const c = ctx.conditions as MQConditions;
          if (c.reduceMotion) return;
          gsap.set('.compare__row', { autoAlpha: 0, y: 24 });
          ScrollTrigger.batch('.compare__row', {
            start: 'top 88%',
            once: true,
            onEnter: (rows) => gsap.to(rows, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' }),
          });
          gsap.from('.compare__fill', {
            scaleX: 0,
            transformOrigin: '0% 50%',
            stagger: 0.1,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.compare__bars', start: 'top 80%', toggleActions: 'play none none reverse' },
          });
        });
        return () => mm.revert();
      }),
    { scope: root },
  );

  return (
    <section id="compare" className="compare" ref={root} data-bg="#1B130D" data-tone="dark" aria-labelledby="compare-title">
      <div className="compare__head">
        <p className="eyebrow">09 · How we compare</p>
        <h2 className="display display--md" id="compare-title">
          Café taste. <em className="accent">Kitchen</em> price.
        </h2>
        <p>
          We sit between a ready-to-drink can and a café order: {rupees(perGlass(six))} a glass in a carton of six,
          less than half a café cold coffee, with real Coorg Arabica and the flavour kept separate until you pour, so it never tastes stale or syrupy.
        </p>
      </div>

      <div className="compare__bars" role="img" aria-label={`Price per glass: ${BARS.map((b) => `${b.brand} ${rupees(b.glass!)}`).join(', ')}`}>
        {BARS.map((b) => (
          <div className={`compare__bar${b.ours ? ' is-ours' : ''}`} key={b.brand} aria-hidden="true">
            <span className="compare__bar-name">{b.brand}</span>
            <span className="compare__track">
              <span className="compare__fill" style={{ width: `${Math.max(4, (b.glass! / MAX) * 100)}%` }} />
            </span>
            <span className="compare__bar-val">{rupees(b.glass!)}</span>
          </div>
        ))}
      </div>

      <div className="compare__table-wrap">
        <table className="compare__table">
          <caption className="visually-hidden">Flipside compared with other coffee formats sold in India</caption>
          <thead>
            <tr>
              <th scope="col">Brand</th>
              <th scope="col">Format</th>
              <th scope="col">Pack and MRP</th>
              <th scope="col">Per glass</th>
              <th scope="col">What it takes</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr className={`compare__row${r.ours ? ' is-ours' : ''}`} key={r.brand}>
                <th scope="row">{r.brand}</th>
                <td>{r.format}</td>
                <td>{r.pack}</td>
                <td>
                  {r.glass === null ? '—' : rupees(r.glass)}
                  {r.glassNote && <small>{r.glassNote}</small>}
                </td>
                <td>{r.effort}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="compare__note">
        Indicative MRPs from brand sites and grocery apps (BigBasket, Zepto, Flipkart), December 2026. Brand names are
        trade marks of their owners, used here only for comparison.
      </p>
    </section>
  );
}
