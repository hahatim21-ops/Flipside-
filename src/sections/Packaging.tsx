import { useRef } from 'react';
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { BallGlyph } from '../components/BallGlyph';
import { Wordmark } from '../components/Wordmark';
import { BEST_BEFORE, PACKS, netQty, rupees } from '../lib/product';
import { FLAVOURS } from '../lib/flavours';

const BALLS = [...FLAVOURS.map((f) => f.colour), FLAVOURS[2].colour];

const LABELS = [
  { cls: 'lid', title: 'Lid', text: 'Kraft board, tuck-in flap' },
  { cls: 'balls', title: 'Six balls', text: 'Two sealed halves each' },
  { cls: 'tray', title: 'Insert', text: 'Moulded pulp tray, six cups' },
  { cls: 'sleeve', title: 'Sleeve', text: 'Sage paper band, flavour named' },
  { cls: 'base', title: 'Carton', text: 'Kraft base with the legal panel' },
];

/** The GI-style seal printed on the carton. */
function GiSeal() {
  return (
    <svg className="gi-seal" viewBox="0 0 100 100" role="img" aria-label="Coorg Arabica GI seal">
      <defs>
        <path id="seal-ring" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" />
      </defs>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#3B2418" strokeWidth="1.75" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="#3B2418" strokeWidth="1.75" />
      <text className="gi-seal__ring">
        <textPath href="#seal-ring">COORG ARABICA · GI · KARNATAKA ·</textPath>
      </text>
      <text x="50" y="56" textAnchor="middle" className="gi-seal__gi">
        GI
      </text>
    </svg>
  );
}

export function Packaging() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        if (c.reduceMotion) {
          gsap.set('.carton__sleeve', { autoAlpha: 0 });
          gsap.from('.carton', {
            autoAlpha: 0,
            duration: 0.6,
            scrollTrigger: { trigger: root.current, start: 'top 60%', toggleActions: 'play none none reverse' },
          });
          return;
        }

        gsap.set('.pack-label', { autoAlpha: 0 });
        const tl = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: c.isPhone ? '+=2400' : '+=3200',
            pin: true,
            scrub: 0.8,
          },
        });

        tl.addLabel('in')
          .from('.carton', { xPercent: -140, rotation: -9, duration: 1.1, ease: 'power3.out' }, 'in')
          .from('.pack__step--1', { autoAlpha: 0, y: 20, duration: 0.4 }, 'in+=0.4')
          .addLabel('sleeve', '+=0.2')
          .to('.carton__sleeve', { xPercent: 125, rotation: 5, duration: 1 }, 'sleeve')
          .to('.carton__sleeve', { autoAlpha: 0, duration: 0.3 }, 'sleeve+=0.75')
          .to('.pack__step--1', { autoAlpha: 0, y: -20, duration: 0.3 }, 'sleeve')
          .from('.pack__step--2', { autoAlpha: 0, y: 20, duration: 0.4 }, 'sleeve+=0.3')
          .addLabel('lid', '+=0.3')
          .to('.carton__lid', { yPercent: -210, rotation: -6, xPercent: -4, duration: 0.9, ease: 'back.out(1.4)' }, 'lid')
          .to('.pack__step--2', { autoAlpha: 0, y: -20, duration: 0.3 }, 'lid')
          .from('.pack__step--3', { autoAlpha: 0, y: 20, duration: 0.4 }, 'lid+=0.3')
          .addLabel('rise', '+=0.05')
          .to('.carton__ball', { yPercent: -150, duration: 0.9, stagger: 0.12, ease: 'back.out(1.6)' }, 'rise')
          .addLabel('explode', '+=0.4')
          .to('.pack__step--3', { autoAlpha: 0, y: -20, duration: 0.3 }, 'explode')
          .to('.carton__lid', { yPercent: -470, rotation: 0, xPercent: 0, duration: 1 }, 'explode')
          .to('.carton__balls', { yPercent: -95, duration: 1 }, 'explode')
          .to('.carton__ball', { yPercent: -120, duration: 1 }, 'explode')
          .to('.carton__tray', { yPercent: -150, duration: 1 }, 'explode')
          .fromTo(
            '.carton__sleeve',
            { autoAlpha: 0, xPercent: 125, rotation: 5 },
            { autoAlpha: 1, xPercent: c.isPhone ? 0 : 75, yPercent: c.isPhone ? 140 : 55, rotation: 0, scale: c.isPhone ? 0.8 : 0.45, duration: 1 },
            'explode',
          )
          .to('.carton', { scale: c.isPhone ? 0.78 : 0.86, y: c.isPhone ? '6vh' : '4vh', duration: 1 }, 'explode')
          .to('.pack-label', { autoAlpha: 1, duration: 0.4, stagger: 0.12 }, 'explode+=0.8')
          .from('.pack-label path', { drawSVG: '0%', duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 'explode+=0.8')
          .to({}, { duration: 0.6 });
      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <section id="pack" className="pack" ref={root} data-bg="#3B2418" data-tone="dark" aria-labelledby="pack-title">
      <div className="pack__head">
        <p className="eyebrow eyebrow--light">07 · The packaging</p>
        <h2 className="display display--md" id="pack-title">
          Six balls. <em className="accent">One</em> honest box.
        </h2>
        <div className="pack__steps" aria-hidden="true">
          <p className="pack__step pack__step--1">The sleeve says what’s inside.</p>
          <p className="pack__step pack__step--2">Kraft underneath, with the legal panel.</p>
          <p className="pack__step pack__step--3">Lid up. Six balls, ready to twist.</p>
        </div>
      </div>

      <div className="pack__stage">
        <div className="carton">
          <div className="carton__balls">
            {BALLS.map((b, i) => (
              <div className="carton__ball" key={i}>
                <BallGlyph size={100} bottom={b} />
              </div>
            ))}
          </div>
          <div className="carton__tray" aria-hidden="true">
            {BALLS.map((_, i) => (
              <span key={i} />
            ))}
          </div>

          <div className="carton__base">
            <div className="carton__front">
              <div className="carton__brand">
                <Wordmark className="wordmark--pack" />
                <p className="carton__tag">Put two and two together.</p>
                <p className="carton__desc">Coffee concentrate + flavour shot · 6 twist-apart balls</p>
              </div>
              <GiSeal />
            </div>
            <dl className="carton__legal">
              <div>
                <dt>Net qty</dt>
                <dd>{netQty(PACKS[0].count)}</dd>
              </div>
              <div>
                <dt>MRP (incl. of all taxes)</dt>
                <dd>{rupees(PACKS[0].price)}</dd>
              </div>
              <div>
                <dt>FSSAI Lic. No.</dt>
                <dd>To be issued</dd>
              </div>
              <div className="carton__bb">
                <dt>Best before</dt>
                <dd>{BEST_BEFORE}</dd>
              </div>
            </dl>
          </div>

          <div className="carton__lid">
            <span className="carton__lid-face">
              <Wordmark className="wordmark--lid" />
            </span>
          </div>

          <div className="carton__sleeve">
            <Wordmark className="wordmark--sleeve" />
            <p className="carton__sleeve-tag">Put two and two together.</p>
            <p className="carton__sleeve-flavour">
              <span>Flavour</span> Salted Caramel
            </p>
            <p className="carton__sleeve-gi">Made with GI-tagged Coorg Arabica</p>
          </div>

          {LABELS.map((l) => (
            <div className={`pack-label pack-label--${l.cls}`} key={l.cls}>
              <svg viewBox="0 0 80 2" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 1H80" stroke="#C8A27C" strokeWidth="1.75" />
              </svg>
              <p>
                <strong>{l.title}</strong>
                <span>{l.text}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
