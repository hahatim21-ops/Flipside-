import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MQ, scrollToTarget, type MQConditions } from '../lib/gsap';
import { ballRef, ballLayout } from '../lib/ballState';
import { reducedPose, POSE } from '../lib/ballPose';
import { MagneticButton } from '../components/Magnetic';
import { IconArrowDown, IconTwist } from '../components/Icons';

export function Hero({ revealed }: { revealed: boolean }) {
  const root = useRef<HTMLElement>(null);

  // Ball placement + cursor tilt, per breakpoint.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        const ball = ballRef.current;
        ball.L = ballLayout(c);
        if (c.reduceMotion) {
          ball.intro = 1;
          reducedPose(root.current!, POSE.hero);
          return;
        }

        if (window.matchMedia('(pointer: fine)').matches) {
          const tx = gsap.quickTo(ball, 'tiltX', { duration: 1.1, ease: 'power3' });
          const ty = gsap.quickTo(ball, 'tiltY', { duration: 1.1, ease: 'power3' });
          const move = (e: PointerEvent) => {
            tx((e.clientX / window.innerWidth) * 2 - 1);
            ty((e.clientY / window.innerHeight) * 2 - 1);
          };
          window.addEventListener('pointermove', move, { passive: true });
          return () => window.removeEventListener('pointermove', move);
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Entrance, once the preloader reveals the page.
  useGSAP(
    () => {
      if (!revealed) return;
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const { reduceMotion } = ctx.conditions as MQConditions;
        const ball = ballRef.current;
        if (reduceMotion) {
          ball.intro = 1;
          gsap.from('.hero__reveal', { autoAlpha: 0, duration: 0.6 });
          return;
        }
        const split = SplitText.create('.hero__title', { type: 'chars,words,lines', mask: 'lines', linesClass: 'hero__line' });
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .from(split.chars, { yPercent: 115, rotation: 6, duration: 1.1, stagger: 0.028 }, 0)
          .from('.hero__reveal', { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08 }, 0.35)
          .fromTo(ball, { intro: 0 }, { intro: 1, duration: 1.6, ease: 'elastic.out(1, 0.55)' }, 0.15)
          .from('.hero__shape', { scale: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out' }, 0.2);
        gsap.to(ball, { floatY: 0.07, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
      return () => mm.revert();
    },
    { dependencies: [revealed], scope: root },
  );

  return (
    <section id="hero" className="hero" ref={root} data-bg="#16110C" data-tone="dark" aria-labelledby="hero-title">
      <div className="hero__shapes" aria-hidden="true">
        <span className="hero__shape hero__shape--a" data-speed="0.8" />
        <span className="hero__shape hero__shape--b" data-speed="1.15" />
        <svg className="hero__shape hero__shape--bean" data-speed="1.3" viewBox="0 0 60 60">
          <g transform="rotate(-30 30 30)">
            <ellipse cx="30" cy="30" rx="16" ry="24" fill="none" stroke="#C8A27C" strokeWidth="1.75" />
            <path d="M30 8c-6 9 6 15 0 22s6 14 0 22" fill="none" stroke="#C8A27C" strokeWidth="1.75" />
          </g>
        </svg>
      </div>
      <div className="hero__copy">
        <p className="eyebrow hero__reveal">Homegrown in Coorg, Karnataka</p>
        <h1 className="hero__title display" id="hero-title">
          Put two <em className="accent">and</em> two together.
        </h1>
        <p className="hero__lede hero__reveal">
          One palm-sized ball. Twist it into two sealed halves: Coorg Arabica concentrate on top, a flavour shot
          below. Pour both over milk, water or ice. Stir. That’s your coffee.
        </p>
        <div className="hero__actions hero__reveal">
          <MagneticButton type="button" className="btn btn--primary" onClick={() => scrollToTarget('#twist')}>
            <IconTwist size={20} /> Twist it open
          </MagneticButton>
          <a
            className="btn btn--ghost"
            href="#flavours"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#flavours');
            }}
          >
            See the five flavours
          </a>
        </div>
      </div>
      <ul className="hero__facts hero__reveal" aria-label="Quick facts">
        <li>GI-tagged Coorg Arabica</li>
        <li>Five flavour shots</li>
        <li>No machine, no mess</li>
      </ul>
      <p className="hero__scroll hero__reveal" aria-hidden="true">
        <IconArrowDown size={18} /> Scroll to twist
      </p>
    </section>
  );
}
