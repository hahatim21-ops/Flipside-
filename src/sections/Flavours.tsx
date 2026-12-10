import { useRef, useState } from 'react';
import { gsap, useGSAP, Draggable, Flip, ScrollTrigger, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { ballRef, hexToRgb, SAGE_500 } from '../lib/ballState';
import { reducedPose, POSE } from '../lib/ballPose';
import { FLAVOURS } from '../lib/flavours';
import { BallGlyph } from '../components/BallGlyph';
import { IconChevron } from '../components/Icons';

export function Flavours() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const chooseRef = useRef<(i: number, fromDrag?: boolean) => void>(() => {});
  const dragged = useRef(false);

  useGSAP(
    (gsapCtx, contextSafe) =>
      deferSetup(gsapCtx, () => {
      const q = gsap.utils.selector(root);
      const track = q('.flavours__track')[0] as HTMLElement;
      const bgLayer = document.querySelector<HTMLElement>('.page-bg');
      const ball = ballRef.current;
      let inView = false;
      let step = 0;
      const measure = () => {
        const cards = q('.flavour-card') as HTMLElement[];
        step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
      };
      measure();

      const tintBall = (hex: string, liquidHex = hex, duration = 0.9) => {
        gsap.to(ball.bottom, { ...hexToRgb(hex), duration, ease: 'power2.inOut', overwrite: true });
        gsap.to(ball.liquid, { ...hexToRgb(liquidHex), duration, ease: 'power2.inOut', overwrite: true });
      };

      const choose = contextSafe!((i: number, fromDrag = false) => {
        i = gsap.utils.clamp(0, FLAVOURS.length - 1, i);
        const f = FLAVOURS[i];
        if (!fromDrag) {
          gsap.to(track, { x: -i * step, duration: 0.8, ease: 'power3.out', onUpdate: () => drag.update() });
        }
        if (i === activeRef.current) return;
        const reduce = window.matchMedia(MQ.reduceMotion).matches;

        // Flip: capture, swap which detail is showing, animate between the two layouts.
        const details = q('.flavour-detail');
        const state = Flip.getState(details);
        details.forEach((d, j) => d.classList.toggle('is-active', j === i));
        q('.flavour-card').forEach((d, j) => d.classList.toggle('is-active', j === i));
        activeRef.current = i;
        setActive(i);
        Flip.from(state, {
          duration: reduce ? 0 : 0.7,
          ease: 'power3.inOut',
          absolute: true,
          onEnter: (els) =>
            gsap.fromTo(
              els,
              { autoAlpha: 0, y: 36 },
              { autoAlpha: 1, y: 0, duration: reduce ? 0.3 : 0.7, ease: 'power3.out', delay: reduce ? 0 : 0.15 },
            ),
          onLeave: (els) => gsap.to(els, { autoAlpha: 0, y: -36, duration: reduce ? 0.2 : 0.45, ease: 'power2.in' }),
        });
        if (!reduce) {
          gsap.from(q('.flavour-detail.is-active .note-chip'), {
            scale: 0.6,
            autoAlpha: 0,
            stagger: 0.07,
            duration: 0.5,
            delay: 0.35,
            ease: 'back.out(2)',
          });
        }
        tintBall(f.colour);
        root.current!.dataset.bg = f.deep;
        if (inView && bgLayer) gsap.to(bgLayer, { backgroundColor: f.deep, duration: 0.9, ease: 'power2.inOut', overwrite: 'auto' });
      });
      chooseRef.current = choose;

      const [drag] = Draggable.create(track, {
        type: 'x',
        inertia: true,
        edgeResistance: 0.85,
        dragClickables: true,
        bounds: { minX: -(FLAVOURS.length - 1) * step, maxX: 0 },
        snap: { x: (v: number) => Math.round(v / step) * step },
        onPress: () => {
          dragged.current = false;
        },
        onDragStart: () => {
          dragged.current = true;
        },
        onThrowComplete() {
          choose(Math.round(-this.x / step), true);
        },
      });

      const onResize = () => {
        measure();
        drag.applyBounds({ minX: -(FLAVOURS.length - 1) * step, maxX: 0 });
        gsap.set(track, { x: -activeRef.current * step });
        drag.update();
      };
      window.addEventListener('resize', onResize);

      // Tint the ball while this section is on screen; restore sage above it.
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: (self) => {
          inView = self.isActive;
        },
        onEnter: () => tintBall(FLAVOURS[activeRef.current].colour),
        onLeaveBack: () => tintBall(SAGE_500, FLAVOURS[0].colour),
      });

      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        if (c.reduceMotion) {
          reducedPose(root.current!, POSE.flavours);
          return;
        }
        // Ball rises in with the section and re-seals itself...
        gsap.fromTo(
          ball,
          { flavIn: 0 },
          {
            flavIn: 1,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true },
          },
        );
        // ...and travels up and out with it.
        gsap.fromTo(
          ball,
          { flavOut: 0 },
          {
            flavOut: 1,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'bottom bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      return () => {
        window.removeEventListener('resize', onResize);
        mm.revert();
      };
    }),
    { scope: root },
  );

  const f = FLAVOURS[active];

  return (
    <section id="flavours" className="flavours" ref={root} data-bg={FLAVOURS[0].deep} data-tone="dark" aria-labelledby="flavours-title">
      <div className="flavours__inner">
        <div className="flavours__slot" aria-hidden="true" />
        <div className="flavours__info">
          <p className="eyebrow">04 · Pick your flavour half</p>
          <h2 className="visually-hidden" id="flavours-title">
            Flavours
          </h2>
          <div className="flavours__details" aria-live="polite">
            {FLAVOURS.map((fl, i) => (
              <div className={`flavour-detail${i === 0 ? ' is-active' : ''}`} key={fl.id} data-flip-id={fl.id}>
                <h3 className="display display--md">{fl.name}</h3>
                <p className="flavour-detail__line">{fl.line}</p>
                <p className="flavour-detail__label">Tasting notes</p>
                <ul className="flavour-detail__notes">
                  {fl.notes.map((n) => (
                    <li className="note-chip" key={n}>
                      <span style={{ background: fl.colour }} aria-hidden="true" />
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

      <div className="flavours__picker">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous flavour"
          onClick={() => chooseRef.current(activeRef.current - 1)}
          disabled={active === 0}
        >
          <IconChevron dir="left" />
        </button>
        <div className="flavours__viewport" data-cursor="drag">
          <ul className="flavours__track" aria-label="Flavours. Drag, or use the arrow buttons.">
            {FLAVOURS.map((fl, i) => (
              <li key={fl.id}>
                <button
                  type="button"
                  className={`flavour-card${i === 0 ? ' is-active' : ''}`}
                  aria-pressed={i === active}
                  data-cursor="drag"
                  onClick={() => {
                    if (dragged.current) return;
                    chooseRef.current(i);
                  }}
                  onKeyDown={() => {
                    dragged.current = false;
                  }}
                >
                  <BallGlyph size={64} bottom={fl.colour} />
                  <span className="flavour-card__name">{fl.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next flavour"
          onClick={() => chooseRef.current(activeRef.current + 1)}
          disabled={active === FLAVOURS.length - 1}
        >
          <IconChevron dir="right" />
        </button>
      </div>
      <p className="flavours__now" aria-hidden="true">
        Now pouring: <strong>{f.name}</strong>
      </p>
        </div>
      </div>
    </section>
  );
}
