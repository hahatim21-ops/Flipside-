import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { gsap, useGSAP, ScrollTrigger, ScrollSmoother } from './lib/gsap';
import { deferSetup, requestRefresh } from './lib/deferred';
import { Preloader } from './components/Preloader';
import { Cursor } from './components/Cursor';
import { Header } from './components/Header';
import { Hero } from './sections/Hero';
import { Twist } from './sections/Twist';
import { TwoPlusTwo } from './sections/TwoPlusTwo';
import { HowItWorks } from './sections/HowItWorks';
import { Flavours } from './sections/Flavours';
import { Game } from './sections/Game';
import { Coorg } from './sections/Coorg';
import { Packaging } from './sections/Packaging';
import { Rights } from './sections/Rights';
import { Compare } from './sections/Compare';
import { Shop } from './sections/Shop';
import { Footer } from './sections/Footer';

const Stage = lazy(() => import('./three/Stage'));
const flags = new URLSearchParams(window.location.search);

/** Must be the first child inside #smooth-content so ScrollSmoother exists before any ScrollTrigger. */
function Smoother() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const sm = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: 1.15,
        effects: true,
        smoothTouch: 0.12,
      });
      // Every visit starts at the preloader and hero.
      ScrollTrigger.clearScrollMemory('manual');
      sm.scrollTop(0);
    });
    return () => mm.revert();
  });
  return null;
}

export default function App() {
  const [revealed, setRevealed] = useState(false);
  const [bagCount, setBagCount] = useState(0);
  const bagRef = useRef<HTMLButtonElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const [lite] = useState(() =>
    window.matchMedia('(max-width: 699.98px), (pointer: coarse) and (max-width: 1023.98px)').matches,
  );

  // Scroll is locked while the preloader plays.
  useGSAP(
    () => {
      const sm = ScrollSmoother.get();
      if (!revealed) {
        sm?.paused(true);
        document.documentElement.classList.add('is-loading');
      } else {
        sm?.paused(false);
        document.documentElement.classList.remove('is-loading');
        requestRefresh();
      }
    },
    { dependencies: [revealed] },
  );

  // Background colour follows the section in view (queued after every section's pins exist).
  useGSAP((gsapCtx) =>
    deferSetup(gsapCtx, () => {
    const sections = gsap.utils.toArray<HTMLElement>('[data-bg]');
    const triggers = sections.map((section) =>
      ScrollTrigger.create({
        // Pinned sections are wrapped in a pin-spacer; use it so the colour holds for the whole pin.
        trigger: section.parentElement?.classList.contains('pin-spacer') ? section.parentElement : section,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (!self.isActive) return;
          gsap.to(bgRef.current, {
            backgroundColor: section.dataset.bg,
            duration: 0.7,
            ease: 'power2.out',
            overwrite: 'auto',
          });
          document.documentElement.dataset.tone = section.dataset.tone ?? 'light';
        },
      }),
    );
    document.fonts?.ready.then(requestRefresh);
    return () => triggers.forEach((t) => t.kill());
    }),
  );

  const onReveal = useCallback(() => setRevealed(true), []);

  return (
    <>
      <div className="page-bg" ref={bgRef} aria-hidden="true" />
      <div className="stage" aria-hidden="true">
        {!flags.has('no3d') && (
          <Suspense fallback={null}>
            <Stage lite={lite} />
          </Suspense>
        )}
      </div>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header count={bagCount} ref={bagRef} />

      <div id="smooth-wrapper">
        <div id="smooth-content">
          <Smoother />
          <main id="main">
            <Hero revealed={revealed} />
            <Twist />
            <TwoPlusTwo />
            <HowItWorks />
            <Flavours />
            <Game />
            <Coorg />
            <Packaging />
            <Rights />
            <Compare />
            <Shop bagRef={bagRef} onAdded={(n) => setBagCount((c) => c + n)} />
          </main>
          <Footer />
        </div>
      </div>

      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Preloader onReveal={onReveal} />
    </>
  );
}
