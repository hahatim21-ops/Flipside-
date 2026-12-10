import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { IconBrush, IconHills, IconLock, IconQuote, IconSphere, IconWordmark } from '../components/Icons';

const CARDS = [
  {
    label: 'TRADEMARK · NAME',
    Icon: IconWordmark,
    title: 'Flipside™',
    body: 'The brand name as a word mark, filed in Class 30, which covers coffee. It tells you who made the ball.',
    law: 'Trade Marks Act, 1999',
  },
  {
    label: 'TRADEMARK · TAGLINE',
    Icon: IconQuote,
    title: '“Put two and two together.”',
    body: 'A slogan can be registered once people link it to one source. Ours earns that by sitting on every pack.',
    law: 'Trade Marks Act, 1999',
  },
  {
    label: 'INDUSTRIAL DESIGN',
    Icon: IconSphere,
    title: 'The twist-apart ball',
    body: 'The look of the sphere: two-tone halves, the raised twist band, the foot ring. Design law protects how it looks, not how it works.',
    law: 'Designs Act, 2000',
  },
  {
    label: 'GEOGRAPHICAL INDICATION',
    Icon: IconHills,
    title: 'Coorg Arabica Coffee',
    body: 'Registered as a GI in 2019. The name belongs to the region and its registered producers. We use it because our beans genuinely come from there.',
    law: 'GI of Goods Act, 1999',
  },
  {
    label: 'COPYRIGHT',
    Icon: IconBrush,
    title: 'Artwork and words',
    body: 'Pack illustrations, the Coorg hills artwork and this copy are original works. Protection is automatic from the moment they are made.',
    law: 'Copyright Act, 1957',
  },
  {
    label: 'TRADE SECRET',
    Icon: IconLock,
    title: 'The recipe',
    body: 'The concentrate ratio and flavour formulas stay secret. India has no trade secret statute, so NDAs and confidentiality clauses do the work.',
    law: 'Contract law and equity',
  },
];

const EGG = 'M100 18C142 18 168 84 168 132C168 178 138 206 100 206C62 206 32 178 32 132C32 84 58 18 100 18Z';
const BALL = 'M100 28C148 28 186 66 186 114C186 162 148 200 100 200C52 200 14 162 14 114C14 66 52 28 100 28Z';

export function Rights() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        const labels = gsap.utils.toArray<HTMLElement>('.right-card__label');

        if (c.reduceMotion) {
          gsap.set('.egg-outline', { morphSVG: BALL });
          gsap.set('.egg-ball', { autoAlpha: 1 });
          return;
        }

        gsap.set('.right-card', { autoAlpha: 0, y: 50 });
        ScrollTrigger.batch('.right-card', {
          start: 'top 85%',
          once: true,
          onEnter: (cards) => {
            gsap.to(cards, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' });
            cards.forEach((card, i) => {
              const label = card.querySelector<HTMLElement>('.right-card__label')!;
              gsap.to(label, {
                duration: 1.3,
                delay: 0.15 + i * 0.12,
                scrambleText: { text: label.dataset.text!, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·0123456789', speed: 0.5, revealDelay: 0.35 },
              });
            });
          },
        });
        labels.forEach((l) => (l.textContent = l.dataset.text!.replace(/[A-Z]/g, '·')));

        gsap
          .timeline({
            defaults: { ease: 'power2.inOut' },
            scrollTrigger: { trigger: '.egg', start: 'top 70%', end: 'center 40%', scrub: 0.6 },
          })
          .from('.egg-copy > *', { autoAlpha: 0, y: 24, stagger: 0.1, duration: 0.5 })
          .to('.egg-cross', { autoAlpha: 1, duration: 0.3 }, 0.3)
          .to('.egg-cross', { autoAlpha: 0, duration: 0.2 }, 0.75)
          .to('.egg-outline', { morphSVG: { shape: BALL, type: 'rotational' }, duration: 1 }, 0.8)
          .to('.egg-ball', { autoAlpha: 1, duration: 0.4 }, 1.5)
          .from('.egg-band', { scaleX: 0, transformOrigin: '50% 50%', duration: 0.4 }, 1.6);
      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <section id="rights" className="rights" ref={root} data-bg="#F2F4EC" aria-labelledby="rights-title">
      <div className="rights__head">
        <p className="eyebrow">08 · Property rights</p>
        <h2 className="display display--md" id="rights-title">
          One small ball. <em className="accent">Six</em> kinds of protection.
        </h2>
        <p>
          A coffee brand is more than coffee. Here is everything Flipside owns, borrows or keeps quiet, and the
          Indian law that covers each piece.
        </p>
      </div>

      <ul className="rights__grid">
        {CARDS.map(({ label, Icon, title, body, law }) => (
          <li className="right-card" key={label}>
            <div className="right-card__top">
              <Icon size={28} />
              <span className="right-card__label" data-text={label} aria-hidden="true">
                {label}
              </span>
              <span className="visually-hidden">{label}</span>
            </div>
            <h3>{title}</h3>
            <p>{body}</p>
            <p className="right-card__law">{law}</p>
          </li>
        ))}
      </ul>

      <div className="egg">
        <div className="egg-art">
          <svg viewBox="0 0 200 224" role="img" aria-label="An egg outline morphing into the Flipside ball">
            <defs>
              <clipPath id="egg-clip">
                <path d={BALL} />
              </clipPath>
            </defs>
            <g className="egg-ball" clipPath="url(#egg-clip)">
              <rect x="0" y="0" width="200" height="114" fill="#6B4226" />
              <rect x="0" y="114" width="200" height="110" fill="#8A9A74" />
              <rect className="egg-band" x="0" y="106" width="200" height="16" fill="#4F5D3F" />
            </g>
            <path className="egg-outline" d={EGG} fill="none" stroke="#23130C" strokeWidth="1.75" />
            <g className="egg-cross" stroke="#B9763A" strokeWidth="3" strokeLinecap="round">
              <path d="M60 70 140 170" />
              <path d="M140 70 60 170" />
            </g>
          </svg>
        </div>
        <div className="egg-copy">
          <p className="eyebrow">Why a ball, not an egg?</p>
          <h3 className="display display--sm">
            Because the egg is <em className="accent">taken</em>.
          </h3>
          <p>
            An egg that splits open with a treat inside is strongly associated with Kinder Joy. Borrowing a shape
            the public already links to another brand invites confusion, and with it a passing-off claim.
          </p>
          <p>
            So we started from scratch: a full sphere, an equator twist band, a flat foot and a brown-and-sage split.
            A shape that is new, ours, and registrable as a design.
          </p>
        </div>
      </div>
    </section>
  );
}
