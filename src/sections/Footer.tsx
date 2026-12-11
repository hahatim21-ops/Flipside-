import { useRef } from 'react';
import { gsap, useGSAP, Observer, scrollToTarget } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { BallGlyph } from '../components/BallGlyph';
import { LogoMark } from '../components/LogoMark';
import { Wordmark } from '../components/Wordmark';

function Run() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <span className="marquee__item" key={i}>
          Put two <em className="accent">and</em> two together.
          <BallGlyph size={56} bottom={['#EBD9A8', '#A0663C', '#D29545'][i]} />
        </span>
      ))}
    </>
  );
}

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });
        loop.totalTime(loop.duration() * 50); // room to run backwards
        let dir = 1;
        const obs = Observer.create({
          target: window,
          type: 'wheel,touch,scroll',
          onChangeY: (self) => {
            const v = self.velocityY;
            dir = v < 0 ? -1 : 1;
            const speed = gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 350);
            gsap.to(loop, { timeScale: speed * dir, duration: 0.25, overwrite: true });
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.3, ease: 'power2.out' });
          },
        });
        gsap.from('.footer__grid > *', {
          autoAlpha: 0,
          y: 24,
          stagger: 0.1,
          scrollTrigger: { trigger: '.footer__grid', start: 'top 90%', toggleActions: 'play none none reverse' },
        });
        return () => obs.kill();
      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <footer className="footer" ref={root} data-bg="#24301B" data-tone="dark">
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          <Run />
          <Run />
        </div>
      </div>
      <div className="footer__grid">
        <div>
          <div className="footer__brand">
            <LogoMark className="logo-mark--footer" />
            <Wordmark className="wordmark--footer" />
          </div>
          <p>Homegrown coffee from Coorg, in a ball that twists in two.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {[
              ['#twist', 'The twist'],
              ['#flavours', 'Flavours'],
              ['#game', 'Make one'],
              ['#rights', 'Property rights'],
              ['#shop', 'Shop'],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(href);
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer__note">
          <p className="footer__assign">A concept brand created for a university assignment on property rights.</p>
          <p>
            Coorg Arabica Coffee is a registered Geographical Indication of India. Other brand names on this page
            are trade marks of their owners, mentioned only for comparison. Flipside has no affiliation with them.
          </p>
        </div>
      </div>
      <p className="footer__base">© 2026 Flipside · Coorg, Karnataka</p>
    </footer>
  );
}
