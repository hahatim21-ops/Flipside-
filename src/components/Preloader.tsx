import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';

/**
 * Bean outline draws itself (DrawSVG), morphs into a circle (MorphSVG) while the
 * counter runs 0 to 100, then a disc expands from that circle to reveal the page.
 */
export function Preloader({ onReveal }: { onReveal: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const { reduceMotion } = ctx.conditions as { reduceMotion: boolean };
        const count = root.current!.querySelector<HTMLElement>('.preloader__count')!;
        const counter = { v: 0 };
        const render = () => (count.textContent = String(Math.round(counter.v)).padStart(3, '0'));

        if (reduceMotion) {
          gsap
            .timeline()
            .to(counter, { v: 100, duration: 0.4, onUpdate: render })
            .call(onReveal)
            .to(root.current, { autoAlpha: 0, duration: 0.4 });
          return;
        }

        const cover = () => {
          const d = Math.hypot(window.innerWidth, window.innerHeight);
          return (d / 96) * 1.08;
        };

        gsap
          .timeline({ defaults: { ease: 'power2.inOut' } })
          .from('.pl-outline, .pl-crease', { drawSVG: '0%', duration: 0.8, stagger: 0.1 })
          .to(counter, { v: 100, duration: 1.45, ease: 'power1.inOut', onUpdate: render }, 0)
          .from('.preloader__meta', { autoAlpha: 0, y: 12, duration: 0.5 }, 0.05)
          .to('.pl-crease', { drawSVG: '50% 50%', duration: 0.3 }, 0.82)
          .to('.pl-outline', { morphSVG: '#pl-circle', rotation: 0, duration: 0.5, ease: 'power3.inOut' }, 0.86)
          .to('.preloader__meta', { autoAlpha: 0, y: -10, duration: 0.3 }, 1.3)
          .set('.preloader__disc', { autoAlpha: 1 }, 1.38)
          .to('.preloader__disc', { scale: cover, duration: 0.75, ease: 'expo.in' }, 1.38)
          .call(onReveal, undefined, 1.95)
          .to(root.current, { autoAlpha: 0, duration: 0.4, ease: 'power1.out' }, 2.1);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="preloader" ref={root} role="status" aria-live="polite" aria-label="Loading Flipside">
      <div className="preloader__mark">
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <path id="pl-circle" d="M60 12a48 48 0 1 1 0 96a48 48 0 1 1 0-96z" fill="none" stroke="none" />
          <g transform="rotate(-28 60 60)">
            <path
              className="pl-outline"
              d="M60 14C82 14 94 36 94 60C94 86 80 106 60 106C38 106 26 84 26 60C26 34 40 14 60 14Z"
              fill="none"
              stroke="#F3E9D8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              className="pl-crease"
              d="M60 20C49 36 70 48 58 62C49 73 62 88 60 100"
              fill="none"
              stroke="#C8A27C"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
        <div className="preloader__disc" aria-hidden="true" />
      </div>
      <div className="preloader__meta">
        <span className="preloader__count" aria-hidden="true">
          000
        </span>
        <span className="preloader__label">Coorg Arabica, warming up</span>
      </div>
    </div>
  );
}
