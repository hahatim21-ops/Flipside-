import { useRef, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

/** A real <button> that leans toward the pointer (quickTo) and springs back. */
export function MagneticButton({
  children,
  className = '',
  strength = 0.38,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLButtonElement>(null);

  useGSAP(
    (_c, contextSafe) => {
      const btn = ref.current!;
      if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
      const inner = btn.querySelector('.magnetic__inner')!;
      const bx = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3' });
      const by = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3' });
      const ix = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3' });
      const iy = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3' });
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        bx(dx * strength);
        by(dy * strength);
        ix(dx * strength * 0.45);
        iy(dy * strength * 0.45);
      };
      const leave = contextSafe!(() => {
        gsap.to([btn, inner], { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)', overwrite: true });
      });
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      return () => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', leave);
      };
    },
    { scope: ref },
  );

  return (
    <button ref={ref} className={`magnetic ${className}`} {...rest}>
      <span className="magnetic__inner">{children}</span>
    </button>
  );
}
