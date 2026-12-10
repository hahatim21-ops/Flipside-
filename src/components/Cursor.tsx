import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

const INTERACTIVE = 'a, button, [role="button"], input, label, select, [data-cursor]';

/** Dot + ring cursor. Grows over interactive elements, reads "drag" on Draggables. */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      if (!window.matchMedia('(pointer: fine)').matches) return;
      const el = root.current!;
      const ring = el.querySelector('.cursor__ring')!;
      const label = el.querySelector('.cursor__label')!;
      document.documentElement.classList.add('has-cursor');

      gsap.set(el, { xPercent: 0, yPercent: 0, autoAlpha: 0 });
      const xDot = gsap.quickTo('.cursor__dot', 'x', { duration: 0.12, ease: 'power3' });
      const yDot = gsap.quickTo('.cursor__dot', 'y', { duration: 0.12, ease: 'power3' });
      const xRing = gsap.quickTo('.cursor__ringwrap', 'x', { duration: 0.45, ease: 'power3' });
      const yRing = gsap.quickTo('.cursor__ringwrap', 'y', { duration: 0.45, ease: 'power3' });
      let mode = '';
      let shown = false;

      const setMode = contextSafe!((next: string) => {
        if (next === mode) return;
        mode = next;
        gsap.to(ring, {
          scale: next === 'drag' ? 2.3 : next === 'hover' ? 1.7 : 1,
          backgroundColor: next === 'drag' ? 'rgba(243,233,216,0.95)' : 'rgba(243,233,216,0)',
          duration: 0.35,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(label, { autoAlpha: next === 'drag' ? 1 : 0, scale: next === 'drag' ? 1 : 0.6, duration: 0.25 });
        gsap.to('.cursor__dot', { scale: next ? 0 : 1, duration: 0.2 });
      });

      const move = contextSafe!((e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        if (!shown) {
          shown = true;
          gsap.to(el, { autoAlpha: 1, duration: 0.3 });
        }
        xDot(e.clientX);
        yDot(e.clientY);
        xRing(e.clientX);
        yRing(e.clientY);
      });
      const over = (e: PointerEvent) => {
        const t = (e.target as Element | null)?.closest?.(INTERACTIVE);
        if (!t) return setMode('');
        setMode(t.getAttribute('data-cursor') === 'drag' ? 'drag' : 'hover');
      };
      const leave = contextSafe!(() => {
        shown = false;
        gsap.to(el, { autoAlpha: 0, duration: 0.2 });
      });

      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerover', over, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      return () => {
        window.removeEventListener('pointermove', move);
        document.removeEventListener('pointerover', over);
        document.documentElement.removeEventListener('pointerleave', leave);
        document.documentElement.classList.remove('has-cursor');
      };
    },
    { scope: root },
  );

  return (
    <div className="cursor" ref={root} aria-hidden="true">
      <div className="cursor__ringwrap">
        <div className="cursor__ring" />
        <span className="cursor__label">drag</span>
      </div>
      <div className="cursor__dot" />
    </div>
  );
}
