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


export function Rights() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        const labels = gsap.utils.toArray<HTMLElement>('.right-card__label');

        if (c.reduceMotion) return;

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

      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <section id="rights" className="rights" ref={root} data-bg="#17110D" data-tone="dark" aria-labelledby="rights-title">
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

    </section>
  );
}
