import { useRef, useState } from 'react';
import { gsap, useGSAP, Draggable, MQ } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { reducedPose, POSE } from '../lib/ballPose';
import { FLAVOURS } from '../lib/flavours';
import { Glass, HalfShell } from '../components/Glass';
import { IconRestart } from '../components/Icons';

const BASES = [
  { id: 'milk', label: 'Milk', colour: '#F7F1E6' },
  { id: 'water', label: 'Water', colour: '#DCE7E6' },
  { id: 'ice', label: 'Ice', colour: '#E9EFEA' },
] as const;
type BaseId = (typeof BASES)[number]['id'];

function drinkName(flavour: string, base: BaseId) {
  if (base === 'milk') return `${flavour} Latte`;
  if (base === 'water') return `${flavour} Long Black`;
  return `Iced ${flavour} Coffee`;
}

export function Game() {
  const root = useRef<HTMLElement>(null);
  const [flavourIdx, setFlavourIdx] = useState(1);
  const [base, setBase] = useState<BaseId>('milk');
  const [poured, setPoured] = useState({ coffee: false, flavour: false });
  const [announce, setAnnounce] = useState('');
  const pouredRef = useRef(poured);
  const dragged = useRef(false);
  pouredRef.current = poured;
  const api = useRef<{ pour: (k: 'coffee' | 'flavour') => void; reset: () => void }>({ pour: () => {}, reset: () => {} });

  const flavour = FLAVOURS[flavourIdx];
  const done = poured.coffee && poured.flavour;

  useGSAP(
    (gsapCtx, contextSafe) =>
      deferSetup(gsapCtx, () => {
      const q = gsap.utils.selector(root);
      const glass = q('.game__glass')[0] as HTMLElement;
      const reduce = () => window.matchMedia(MQ.reduceMotion).matches;
      const mm = gsap.matchMedia();
      mm.add(MQ.reduceMotion, () => {
        reducedPose(root.current!, POSE.after);
      });

      gsap.set(q('.game__glass .g-coffee'), { y: 200 });
      gsap.set(q('.game__glass .g-flavour'), { y: 220 });
      gsap.set(q('.game__glass .g-swirl'), { drawSVG: '0%' });
      gsap.set(q('.game__result'), { autoAlpha: 0 });
      const waves = gsap.to(q('.game__glass .g-wave'), { x: -220, duration: 3, ease: 'none', repeat: -1 });

      const confetti = contextSafe!(() => {
        const layer = q('.game__confetti')[0] as HTMLElement;
        layer.innerHTML = '';
        const n = reduce() ? 0 : 42;
        for (let i = 0; i < n; i++) {
          const b = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          b.setAttribute('viewBox', '0 0 20 28');
          b.setAttribute('class', 'bean');
          b.innerHTML =
            '<ellipse cx="10" cy="14" rx="9" ry="13" fill="' +
            (i % 3 ? '#6B4226' : '#3B2418') +
            '"/><path d="M10 2c-3 5 3 8 0 12s3 8 0 12" fill="none" stroke="#C8A27C" stroke-width="1.75" stroke-linecap="round"/>';
          layer.appendChild(b);
        }
        const beans = layer.querySelectorAll('.bean');
        beans.forEach((bean) => {
          const angle = gsap.utils.random(-Math.PI * 0.95, -Math.PI * 0.05);
          const v = gsap.utils.random(180, 420);
          gsap
            .timeline({ onComplete: () => bean.remove() })
            .set(bean, { x: 0, y: 0, rotation: gsap.utils.random(0, 360), scale: gsap.utils.random(0.6, 1.2) })
            .to(bean, { x: Math.cos(angle) * v, duration: 1.6, ease: 'power1.out' }, 0)
            .to(bean, { y: Math.sin(angle) * v, duration: 0.6, ease: 'power2.out' }, 0)
            .to(bean, { y: '+=' + gsap.utils.random(320, 520), duration: 1, ease: 'power2.in' }, 0.6)
            .to(bean, { rotation: '+=' + gsap.utils.random(-540, 540), duration: 1.6, ease: 'none' }, 0)
            .to(bean, { autoAlpha: 0, duration: 0.4 }, 1.2);
        });
        gsap.fromTo(
          q('.game__result'),
          { autoAlpha: 0, scale: 0.8, y: 20 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.8, ease: 'back.out(2)', delay: 0.15 },
        );
      });

      const pour = contextSafe!((kind: 'coffee' | 'flavour') => {
        if (pouredRef.current[kind]) return;
        const half = q(`.game__half--${kind}`)[0] as HTMLElement;
        const stream = q(`.game__stream--${kind}`)[0] as HTMLElement;
        const g = glass.getBoundingClientRect();
        const h = half.getBoundingClientRect();
        const curX = Number(gsap.getProperty(half, 'x'));
        const curY = Number(gsap.getProperty(half, 'y'));
        const tx = curX + (g.left + g.width * 0.62 - (h.left + h.width / 2));
        const ty = curY + (g.top - h.height * 0.9 - h.top);
        const r = reduce();
        const next = { ...pouredRef.current, [kind]: true };
        pouredRef.current = next;
        setPoured(next);
        setAnnounce(kind === 'coffee' ? 'Coffee half poured into the glass.' : 'Flavour half poured into the glass.');

        const tl = gsap.timeline({
          onComplete: () => {
            if (next.coffee && next.flavour) {
              confetti();
              setAnnounce('Both halves in. Your drink is ready.');
            }
          },
        });
        tl.to(half, { x: tx, y: ty, rotation: 0, duration: r ? 0 : 0.5, ease: 'power3.out' })
          .to(half, { rotation: -125, duration: r ? 0 : 0.45, ease: 'power2.inOut' })
          .fromTo(stream, { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: r ? 0 : 0.3, ease: 'none' }, '-=0.1')
          .to(q(`.game__glass .g-${kind}`), { y: 0, duration: r ? 0 : 1.1, ease: 'power2.out' }, '<')
          .to(stream, { scaleY: 0, transformOrigin: '50% 100%', duration: r ? 0 : 0.25 }, '>-0.2')
          .to(half, { autoAlpha: 0, scale: 0.6, y: '-=40', duration: r ? 0 : 0.4 }, '>');
        if (kind === 'flavour') tl.to(q('.game__glass .g-swirl'), { drawSVG: '100%', duration: r ? 0 : 0.9 }, '<-0.6');
      });

      const reset = contextSafe!(() => {
        pouredRef.current = { coffee: false, flavour: false };
        setPoured(pouredRef.current);
        setAnnounce('Glass emptied. Start again.');
        gsap.to(q('.game__half'), { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: 'power3.out' });
        gsap.to(q('.game__glass .g-coffee'), { y: 200, duration: 0.5 });
        gsap.to(q('.game__glass .g-flavour'), { y: 220, duration: 0.5 });
        gsap.to(q('.game__glass .g-swirl'), { drawSVG: '0%', duration: 0.3 });
        gsap.to(q('.game__result'), { autoAlpha: 0, duration: 0.3 });
        drags.forEach((d) => d.enable());
      });
      api.current = { pour, reset };

      const drags = (['coffee', 'flavour'] as const).map(
        (kind) =>
          Draggable.create(q(`.game__half--${kind}`), {
            type: 'x,y',
            bounds: root.current,
            zIndexBoost: true,
            dragClickables: true,
            onDragStart: () => {
              dragged.current = true;
            },
            onPress() {
              dragged.current = false;
              gsap.to(this.target, { scale: 1.08, duration: 0.2 });
            },
            onRelease() {
              gsap.to(this.target, { scale: 1, duration: 0.2 });
            },
            onDrag() {
              glass.classList.toggle('is-target', this.hitTest(glass, '25%'));
            },
            onDragEnd() {
              glass.classList.remove('is-target');
              if (this.hitTest(glass, '25%')) {
                this.disable();
                pour(kind);
              } else {
                gsap.to(this.target, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
              }
            },
          })[0],
      );

      return () => {
        mm.revert();
        waves.kill();
        drags.forEach((d) => d.kill());
      };
    }),
    { scope: root },
  );

  const baseColour = BASES.find((b) => b.id === base)!.colour;

  return (
    <section id="game" className="game" ref={root} data-bg="#161D13" data-tone="dark" aria-labelledby="game-title">
      <div className="game__head">
        <p className="eyebrow">05 · Make your coffee</p>
        <h2 className="display display--md" id="game-title">
          Your turn. <em className="accent">Drop</em> both halves in.
        </h2>
        <p className="game__hint">
          Drag the brown half and the green half into the glass. On a keyboard, tab to a half and press Enter.
        </p>
      </div>

      <div className="game__controls">
        <fieldset className="chips">
          <legend>Pour over</legend>
          {BASES.map((b) => (
            <label key={b.id} className="chip">
              <input
                type="radio"
                name="game-base"
                value={b.id}
                checked={base === b.id}
                disabled={poured.coffee || poured.flavour}
                onChange={() => setBase(b.id)}
              />
              <span>{b.label}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="chips">
          <legend>Flavour half</legend>
          {FLAVOURS.map((f, i) => (
            <label key={f.id} className="chip">
              <input
                type="radio"
                name="game-flavour"
                value={f.id}
                checked={flavourIdx === i}
                disabled={poured.flavour}
                onChange={() => setFlavourIdx(i)}
              />
              <span>
                <i style={{ background: f.colour }} aria-hidden="true" />
                {f.name}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="game__table">
        <div className="game__halves">
          <button
            type="button"
            className="game__half game__half--coffee"
            data-cursor="drag"
            onClick={() => !dragged.current && api.current.pour('coffee')}
            onKeyDown={() => (dragged.current = false)}
            disabled={poured.coffee}
            aria-label="Coffee half. Press Enter to pour it into the glass, or drag it there."
          >
            <HalfShell tone="brown" />
            <span>Coffee half</span>
          </button>
          <button
            type="button"
            className="game__half game__half--flavour"
            data-cursor="drag"
            onClick={() => !dragged.current && api.current.pour('flavour')}
            onKeyDown={() => (dragged.current = false)}
            disabled={poured.flavour}
            aria-label={`${flavour.name} flavour half. Press Enter to pour it into the glass, or drag it there.`}
          >
            <HalfShell tone="sage" />
            <span>{flavour.name} half</span>
          </button>
        </div>

        <div className="game__glasswrap">
          <span className="game__stream game__stream--coffee" aria-hidden="true" />
          <span className="game__stream game__stream--flavour" style={{ background: flavour.colour }} aria-hidden="true" />
          <div className="game__glass">
            <Glass
              layers={['milk', 'coffee', 'flavour']}
              ice={base === 'ice'}
              base={baseColour}
              flavour={flavour.colour}
              label={`Your glass: ${poured.coffee ? 'coffee in' : 'waiting for coffee'}, ${poured.flavour ? 'flavour in' : 'waiting for flavour'}`}
            />
          </div>
          <div className="game__confetti" aria-hidden="true" />
        </div>

        <div className="game__result" aria-hidden={!done}>
          <p className="eyebrow">You made a</p>
          <p className="game__drink display display--md">{drinkName(flavour.name, base)}</p>
          <button type="button" className="btn btn--ghost" onClick={() => api.current.reset()}>
            <IconRestart size={18} /> Make another
          </button>
        </div>
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
