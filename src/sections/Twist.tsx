import { useRef } from 'react';
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { ballRef } from '../lib/ballState';
import { reducedPose, POSE } from '../lib/ballPose';

const STEPS = ['Spin', 'Peel the band', 'Twist apart', 'Peel the foil'];

export function Twist() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        const ball = ballRef.current;

        if (c.reduceMotion) {
          reducedPose(root.current!, POSE.twist);
          gsap.set('.twist__step', { opacity: 1 });
          return;
        }

        // Ball glides from its hero spot to centre stage as this section arrives.
        gsap.fromTo(
          ball,
          { approach: 0 },
          {
            approach: 1,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true },
          },
        );

        const steps = gsap.utils.toArray<HTMLElement>('.twist__step');
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: c.isPhone ? '+=2000' : '+=2800',
            pin: true,
            scrub: 0.8,
          },
        });

        tl.addLabel('spin')
          .to(ball, { rotY: Math.PI, duration: 1 }, 'spin')
          .to(steps[0], { opacity: 1, duration: 0.2 }, 'spin')
          .addLabel('band')
          .to(ball, { band: 1, duration: 1.1, ease: 'power1.inOut' }, 'band')
          .to(steps[0], { opacity: 0.35, duration: 0.2 }, 'band')
          .to(steps[1], { opacity: 1, duration: 0.2 }, 'band')
          .addLabel('apart')
          .to(ball, { open: 1, duration: 1.3, ease: 'power3.inOut' }, 'apart')
          .to(steps[1], { opacity: 0.35, duration: 0.2 }, 'apart')
          .to(steps[2], { opacity: 1, duration: 0.2 }, 'apart')
          .from('.twist__caption--top', { autoAlpha: 0, x: -40, duration: 0.6 }, 'apart+=0.7')
          .addLabel('foil')
          .to(ball, { foil: 1, duration: 1.1 }, 'foil')
          .to(steps[2], { opacity: 0.35, duration: 0.2 }, 'foil')
          .to(steps[3], { opacity: 1, duration: 0.2 }, 'foil')
          .from('.twist__caption--bottom', { autoAlpha: 0, x: 40, duration: 0.6 }, 'foil+=0.5')
          .to({}, { duration: 0.6 });
        tl.fromTo('.twist__bar span', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: tl.duration() }, 0);
      });
      return () => mm.revert();
    }),
    { scope: root },
  );

  return (
    <section id="twist" className="twist" ref={root} data-bg="#1E140E" data-tone="dark" aria-labelledby="twist-title">
      <div className="twist__head">
        <p className="eyebrow">01 · The twist</p>
        <h2 className="display display--md" id="twist-title">
          Two halves. <em className="accent">One</em> twist.
        </h2>
      </div>
      <ol className="twist__steps">
        {STEPS.map((s, i) => (
          <li className="twist__step" key={s}>
            <span className="twist__num">0{i + 1}</span> {s}
          </li>
        ))}
      </ol>
      <div className="twist__caption twist__caption--top">
        <span className="swatch swatch--brown" aria-hidden="true" />
        <div>
          <h3>Top half · the coffee</h3>
          <p>
            Coorg Arabica concentrate. Slow-steeped, dark and glossy, sealed under foil until the second you need
            it.
          </p>
        </div>
      </div>
      <div className="twist__caption twist__caption--bottom">
        <span className="swatch swatch--sage" aria-hidden="true" />
        <div>
          <h3>Bottom half · the flavour</h3>
          <p>A flavour shot: French vanilla, hazelnut, salted caramel, mocha or Irish cream.</p>
        </div>
      </div>
      <div className="twist__bar" aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
