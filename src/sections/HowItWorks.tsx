import { useRef } from 'react';
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { reducedPose, POSE } from '../lib/ballPose';
import { Glass, HalfShell } from '../components/Glass';
import { BallGlyph } from '../components/BallGlyph';
import { IconPour, IconStir, IconTwist } from '../components/Icons';

const PANELS = [
  {
    n: '01',
    title: 'Twist',
    Icon: IconTwist,
    text: 'Grip the band, pull the tab and twist. The ball opens into two sealed halves. Fill a glass with milk, water or ice while you’re at it.',
  },
  {
    n: '02',
    title: 'Pour',
    Icon: IconPour,
    text: 'Peel the foil on the brown half and pour the Coorg Arabica concentrate straight in. Watch it bloom through the milk.',
  },
  {
    n: '03',
    title: 'Add the flavour',
    Icon: IconStir,
    text: 'Peel the green half and tip in the flavour shot. Two stirs. You just put two and two together.',
  },
];

export function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (gsapCtx) =>
      deferSetup(gsapCtx, () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      // Liquid surfaces always ripple while the section is on screen.
      const waves = gsap.to(q('.g-wave'), { x: -220, duration: 3.2, ease: 'none', repeat: -1, paused: true });

      mm.add(MQ, (ctx) => {
        const c = ctx.conditions as MQConditions;
        if (c.reduceMotion) {
          reducedPose(root.current!, POSE.hidden);
          return;
        }
        const track = q('.how__track')[0] as HTMLElement;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onToggle: (self) => (self.isActive ? waves.play() : waves.pause()),
          },
        });

        const panels = q('.how__panel');
        const inPanel = (i: number) => ({
          containerAnimation: scroll,
          trigger: panels[i],
          start: i === 0 ? 'left right' : 'left 75%',
          end: i === 0 ? 'center center' : 'center 40%',
          scrub: true,
        });

        // 01: halves twist apart, milk fills, ice drops.
        gsap
          .timeline({ scrollTrigger: inPanel(0) })
          .fromTo(q('.how__panel--0 .twist-top'), { rotation: 0, y: 0 }, { rotation: -28, y: -26, x: -10 }, 0)
          .fromTo(q('.how__panel--0 .twist-bottom'), { rotation: 0, y: 0 }, { rotation: 18, y: 18, x: 8 }, 0)
          .from(q('.how__panel--0 .g-milk'), { y: 140, ease: 'power2.out' }, 0.1)
          .from(q('.how__panel--0 .g-cube'), { y: -180, stagger: 0.12, ease: 'bounce.out' }, 0.3);

        // 02: concentrate pours, coffee layer rises.
        gsap
          .timeline({ scrollTrigger: inPanel(1) })
          .fromTo(q('.how__panel--1 .pour-half'), { rotation: 0 }, { rotation: 118, ease: 'power2.inOut' }, 0)
          .fromTo(q('.how__panel--1 .stream'), { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 0.4 }, 0.35)
          .from(q('.how__panel--1 .g-coffee'), { y: 60, ease: 'power1.out', duration: 0.8 }, 0.45)
          .to(q('.how__panel--1 .stream'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3 }, 1.15);

        // 03: flavour shot pours, swirls through.
        gsap
          .timeline({ scrollTrigger: inPanel(2) })
          .fromTo(q('.how__panel--2 .pour-half'), { rotation: 0 }, { rotation: -118, ease: 'power2.inOut' }, 0)
          .fromTo(q('.how__panel--2 .stream'), { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 0.4 }, 0.35)
          .from(q('.how__panel--2 .g-flavour'), { y: 50, ease: 'power1.out', duration: 0.8 }, 0.45)
          .fromTo(q('.how__panel--2 .g-swirl'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.9 }, 0.55)
          .to(q('.how__panel--2 .g-swirl'), { rotation: 200, svgOrigin: '110 175', duration: 0.9 }, 0.55)
          .to(q('.how__panel--2 .stream'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3 }, 1.15);
      });
      return () => {
        waves.kill();
        mm.revert();
      };
    }),
    { scope: root },
  );

  return (
    <section id="how" className="how" ref={root} data-bg="#151B12" data-tone="dark" aria-labelledby="how-title">
      <div className="how__head">
        <p className="eyebrow">03 · How it works</p>
        <h2 className="display display--md" id="how-title">
          Three moves. <em className="accent">No</em> machine.
        </h2>
      </div>
      <div className="how__track">
        {PANELS.map(({ n, title, Icon, text }, i) => (
          <article className={`how__panel how__panel--${i}`} key={n} aria-labelledby={`how-${n}`}>
            <div className="how__art">
              {i === 0 && (
                <div className="twist-ball" aria-hidden="true">
                  <div className="twist-top">
                    <svg viewBox="0 0 100 52">
                      <path d="M6 50a44 44 0 0 1 88 0z" fill="#6B4226" />
                      <rect x="5" y="46" width="90" height="6" rx="2" fill="#4F5D3F" />
                    </svg>
                  </div>
                  <div className="twist-bottom">
                    <svg viewBox="0 0 100 52">
                      <path d="M6 2h88a44 44 0 0 1-88 0z" fill="#8A9A74" />
                      <rect x="40" y="44" width="20" height="4" rx="2" fill="#4F5D3F" />
                    </svg>
                  </div>
                </div>
              )}
              {i === 1 && (
                <>
                  <HalfShell tone="brown" className="pour-half pour-half--right" />
                  <span className="stream stream--coffee" />
                </>
              )}
              {i === 2 && (
                <>
                  <HalfShell tone="sage" className="pour-half pour-half--left" />
                  <span className="stream stream--flavour" />
                </>
              )}
              <Glass
                className="how__glass"
                layers={i === 0 ? ['milk'] : i === 1 ? ['milk', 'coffee'] : ['milk', 'coffee', 'flavour']}
                ice={i === 0}
                flavour="#B9763A"
                label={
                  i === 0
                    ? 'A glass of cold milk with ice'
                    : i === 1
                      ? 'Coffee concentrate layered over milk'
                      : 'A layered salted caramel latte with a swirl of flavour'
                }
              />
            </div>
            <div className="how__text">
              <p className="how__n" aria-hidden="true">
                {n}
              </p>
              <h3 id={`how-${n}`}>
                <Icon size={26} /> {title}
              </h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
        <div className="how__end" aria-hidden="true">
          <BallGlyph size={88} bottom="#B9763A" />
        </div>
      </div>
    </section>
  );
}
