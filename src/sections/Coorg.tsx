import { useRef } from 'react';
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';

// Karnataka, hand-simplified from lat/long (x = (lon-74)*60+20, y = (18.5-lat)*55+10).
const KARNATAKA =
  'M224 15L236 37L218 60L230 87L206 120L236 136L218 169L200 191L212 224L248 235L278 263L296 301L272 323L248 356L224 384L194 390L164 373L134 362L104 345L71 318L56 285L44 241L26 208L38 186L20 164L38 136L50 114L92 103L116 70L152 76L164 43L200 32Z';
// Kodagu district, roughly.
const KODAGU = 'M108 330L128 322L146 334L150 352L136 366L116 364L104 350Z';
const MADIKERI = { x: 126, y: 344 };

export function Coorg() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const { reduceMotion } = ctx.conditions as MQConditions;
        if (reduceMotion) return;

        gsap.utils.toArray<HTMLElement>('.mist').forEach((m, i) => {
          gsap.fromTo(
            m,
            { xPercent: i % 2 ? 20 : -25 },
            { xPercent: i % 2 ? -30 : 25, duration: 16 + i * 5, ease: 'sine.inOut', repeat: -1, yoyo: true },
          );
        });

        gsap.from('.coorg__copy > *', {
          autoAlpha: 0,
          y: 30,
          stagger: 0.1,
          duration: 0.9,
          scrollTrigger: { trigger: '.coorg__copy', start: 'top 75%', toggleActions: 'play none none reverse' },
        });

        gsap
          .timeline({
            scrollTrigger: { trigger: '.coorg__map', start: 'top 70%', toggleActions: 'play none none reverse' },
          })
          .from('.map-outline', { drawSVG: '0%', duration: 2.2, ease: 'power2.inOut' })
          .from('.map-district', { autoAlpha: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.6 }, '-=0.6')
          .from('.map-pin', { y: -160, autoAlpha: 0, duration: 0.9, ease: 'bounce.out' }, '-=0.2')
          .fromTo(
            '.map-ripple',
            { scale: 0.2, autoAlpha: 0.9, transformOrigin: '50% 50%' },
            { scale: 2.6, autoAlpha: 0, duration: 1.1, ease: 'power2.out', stagger: 0.25 },
            '-=0.35',
          )
          .from('.map-label', { autoAlpha: 0, x: 16, duration: 0.5 }, '-=0.9')
          .from(
            '.gi-badge',
            { scale: 3.2, rotation: -32, autoAlpha: 0, duration: 0.85, ease: 'stamp', transformOrigin: '50% 50%' },
            '-=0.3',
          )
          .from('.gi-dust', { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: 'power2.out' }, '<0.25');
      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <section id="coorg" className="coorg" ref={root} data-bg="#111811" data-tone="dark" aria-labelledby="coorg-title">
      <div className="coorg__grid">
        <div className="coorg__copy">
          <p className="eyebrow">06 · From Coorg</p>
          <h2 className="display display--md" id="coorg-title">
            Grown in the hills of <em className="accent">Kodagu</em>.
          </h2>
          <p>
            Coorg, or Kodagu, sits high in the Western Ghats of Karnataka. Coffee here grows in the shade of tall
            native trees, with black pepper vines climbing the trunks and mandarin oranges between the rows.
          </p>
          <p>
            Coorg Arabica Coffee has held a Geographical Indication tag since 2019. That name belongs to the
            region and its growers, and every Flipside ball is made with it.
          </p>
        </div>

        <figure className="coorg__map">
          <svg viewBox="0 0 320 400" role="img" aria-labelledby="map-title">
            <title id="map-title">Simplified outline of Karnataka with a pin on Kodagu district</title>
            <path className="map-outline" d={KARNATAKA} fill="none" stroke="#B7C4A4" strokeWidth="1.75" strokeLinejoin="round" />
            <path className="map-district" d={KODAGU} fill="#8A9A74" stroke="#4F5D3F" strokeWidth="1.75" />
            <circle className="map-ripple" cx={MADIKERI.x} cy={MADIKERI.y} r="10" fill="none" stroke="#6B4226" strokeWidth="1.75" />
            <circle className="map-ripple" cx={MADIKERI.x} cy={MADIKERI.y} r="10" fill="none" stroke="#6B4226" strokeWidth="1.75" />
            <g className="map-pin">
              <path
                d={`M${MADIKERI.x} ${MADIKERI.y}c-9-11-14-18-14-25a14 14 0 0 1 28 0c0 7-5 14-14 25z`}
                fill="#6B4226"
                stroke="#3B2418"
                strokeWidth="1.75"
              />
              <circle cx={MADIKERI.x} cy={MADIKERI.y - 25} r="5" fill="#F3E9D8" />
            </g>
            <g className="map-label">
              <path d={`M${MADIKERI.x + 18} ${MADIKERI.y - 26}h40`} stroke="#B7C4A4" strokeWidth="1.75" />
              <text x={MADIKERI.x + 62} y={MADIKERI.y - 30} className="map-text">
                Kodagu
              </text>
              <text x={MADIKERI.x + 62} y={MADIKERI.y - 14} className="map-text map-text--sub">
                (Coorg)
              </text>
            </g>
            <text x="118" y="230" className="map-text map-text--state">
              KARNATAKA
            </text>
          </svg>
          <figcaption>Outline simplified for illustration.</figcaption>

          <div className="gi-badge" role="img" aria-label="GI, Coorg Arabica">
            <svg viewBox="0 0 160 160" aria-hidden="true">
              <defs>
                <path id="gi-ring" d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" />
              </defs>
              <circle cx="80" cy="80" r="74" fill="#6B4226" />
              <circle cx="80" cy="80" r="68" fill="none" stroke="#F3E9D8" strokeWidth="1.75" strokeDasharray="2 4" />
              <circle cx="80" cy="80" r="44" fill="none" stroke="#F3E9D8" strokeWidth="1.75" />
              <text className="gi-ring-text">
                <textPath href="#gi-ring" startOffset="0">
                  COORG ARABICA · GEOGRAPHICAL INDICATION ·
                </textPath>
              </text>
              <text x="80" y="88" textAnchor="middle" className="gi-big">
                GI
              </text>
              <text x="80" y="108" textAnchor="middle" className="gi-small">
                SINCE 2019
              </text>
            </svg>
            <span className="gi-dust" aria-hidden="true" />
          </div>
        </figure>
      </div>

      <div className="coorg__land" aria-hidden="true">
        <svg className="hill hill--1" data-speed="0.82" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0 330C120 280 220 250 340 270C460 290 540 220 680 210C820 200 900 260 1020 250C1140 240 1260 190 1440 220V600H0Z" fill="#2B3624" />
        </svg>
        <div className="mist mist--1" />
        <svg className="hill hill--2" data-speed="0.9" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0 390C140 350 260 320 380 345C520 375 600 300 760 300C900 300 980 360 1120 350C1260 340 1340 300 1440 310V600H0Z" fill="#222C1C" />
          {[180, 300, 720, 820, 1180, 1300].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i % 2 ? 300 : 318})`}>
              <path d="M0 40V-30" stroke="#3A4730" strokeWidth="3" />
              <ellipse cx="0" cy="-48" rx="14" ry="34" fill="#2E3A26" />
            </g>
          ))}
        </svg>
        <div className="mist mist--2" />
        <svg className="hill hill--3" data-speed="0.97" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0 450C160 410 300 400 440 425C580 450 700 390 860 395C1020 400 1100 450 1260 440C1340 435 1400 420 1440 425V600H0Z" fill="#19221A" />
          {Array.from({ length: 34 }, (_, i) => (
            <circle key={i} cx={30 + i * 42} cy={448 + Math.sin(i * 0.9) * 14} r="13" fill="#1F2A1C" />
          ))}
        </svg>
        <div className="mist mist--3" />
        <svg className="hill hill--4" data-speed="1.04" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0 520C200 480 360 470 520 495C700 520 820 470 1000 475C1180 480 1300 510 1440 500V600H0Z" fill="#0C110A" />
        </svg>
      </div>
    </section>
  );
}
