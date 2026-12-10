import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { ballRef } from '../lib/ballState';
import { reducedPose, POSE } from '../lib/ballPose';

/** Kinetic type: the two 2s slide together and become "1 perfect coffee". */
export function TwoPlusTwo() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        if (c.reduceMotion) {
          reducedPose(root.current!, POSE.hidden);
          gsap.set('.two__eq', { autoAlpha: 0.25 });
          return;
        }
        const ball = ballRef.current;
        // The open ball shrinks away as the idea lands.
        gsap.fromTo(
          ball,
          { hide: 0 },
          {
            hide: 1,
            ease: 'power2.in',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 20%', scrub: true },
          },
        );

        const line = SplitText.create('.two__line', { type: 'words' });
        const result = SplitText.create('.two__words', { type: 'chars', mask: 'chars', aria: 'hidden' });
        const a = root.current!.querySelector<HTMLElement>('.two__n--a')!;
        const b = root.current!.querySelector<HTMLElement>('.two__n--b')!;
        const toCentre = (el: HTMLElement) => () => {
          const eq = el.parentElement!.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          return eq.left + eq.width / 2 - (r.left + r.width / 2);
        };

        gsap
          .timeline({
            defaults: { ease: 'power2.inOut' },
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: '+=2000',
              pin: true,
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          })
          .from(line.words, { opacity: 0.12, stagger: 0.12, duration: 0.5, ease: 'none' })
          .from('.two__n--a', { xPercent: -60, autoAlpha: 0, duration: 0.8 }, 0)
          .from('.two__n--b', { xPercent: 60, autoAlpha: 0, duration: 0.8 }, 0)
          .from('.two__plus', { scale: 0, rotation: -180, duration: 0.8 }, 0.1)
          .addLabel('merge', '+=0.3')
          .to('.two__plus', { scale: 0, rotation: 180, autoAlpha: 0, duration: 0.6 }, 'merge')
          .to(a, { x: toCentre(a), rotation: -8, duration: 1.1 }, 'merge')
          .to(b, { x: toCentre(b), rotation: 8, duration: 1.1 }, 'merge')
          .to([a, b], { scale: 0.35, autoAlpha: 0, duration: 0.5, ease: 'power3.in' }, 'merge+=0.85')
          .addLabel('one', '-=0.15')
          .fromTo('.two__one', { scale: 2.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'back.out(2)' }, 'one')
          .from(result.chars, { yPercent: 110, stagger: 0.04, duration: 0.6, ease: 'power4.out' }, 'one+=0.2')
          .from('.two__sub', { autoAlpha: 0, y: 20, duration: 0.5 }, '>-0.2')
          .to({}, { duration: 0.5 });
      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <section id="two" className="two" ref={root} data-bg="#23130C" data-tone="dark" aria-labelledby="two-title">
      <p className="eyebrow eyebrow--light">02 · The idea</p>
      <h2 className="two__line" id="two-title">
        Put two and two together.
      </h2>
      <div className="two__stage">
        <div className="two__eq" aria-hidden="true">
          <span className="two__n two__n--a">2</span>
          <span className="two__plus">+</span>
          <span className="two__n two__n--b">2</span>
        </div>
        <p className="two__result">
          <span className="visually-hidden">Two plus two makes one perfect coffee.</span>
          <span aria-hidden="true">
            <span className="two__one">1</span> <span className="two__words accent">perfect coffee</span>
          </span>
        </p>
      </div>
      <p className="two__sub">
        Coffee half plus flavour half. The kind of glass you’d pay café prices for, made at your own kitchen
        counter.
      </p>
    </section>
  );
}
