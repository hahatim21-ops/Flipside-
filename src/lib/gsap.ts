// Every GSAP plugin the site uses is registered exactly once, here.
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { Observer } from 'gsap/Observer';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  Flip,
  Draggable,
  InertiaPlugin,
  Observer,
  DrawSVGPlugin,
  MorphSVGPlugin,
  ScrambleTextPlugin,
  CustomEase,
);

// A rubber-stamp landing: overshoot, settle, tiny second bounce.
CustomEase.create('stamp', 'M0,0 C0.12,0 0.2,1.28 0.34,1.18 0.46,1.1 0.5,0.92 0.6,0.95 0.7,0.98 0.78,1.02 1,1');
// House ease for most reveals.
CustomEase.create('house', '0.65,0,0.18,1');

gsap.defaults({ ease: 'house', duration: 0.8 });
// Load-time refreshes are batched by lib/deferred (one after setup, one at reveal), so skip the automatic ones.
ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,resize' });

/** Shared gsap.matchMedia() conditions. */
export const MQ = {
  isDesktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  isTablet: '(min-width: 700px) and (max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
  isPhone: '(max-width: 699.98px) and (prefers-reduced-motion: no-preference)',
  reduceMotion: '(prefers-reduced-motion: reduce)',
};
export type MQConditions = { isDesktop: boolean; isTablet: boolean; isPhone: boolean; reduceMotion: boolean };

export function scrollToTarget(target: string | Element) {
  const sm = ScrollSmoother.get();
  if (sm) sm.scrollTo(target, true, 'top top');
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: 'auto' });
  }
}

export {
  gsap,
  useGSAP,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  Flip,
  Draggable,
  InertiaPlugin,
  Observer,
  DrawSVGPlugin,
  MorphSVGPlugin,
  ScrambleTextPlugin,
  CustomEase,
};

if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__fs = { gsap, ScrollTrigger, ScrollSmoother };
}
