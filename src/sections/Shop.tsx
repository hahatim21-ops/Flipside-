import { useRef, useState, type RefObject } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { deferSetup } from '../lib/deferred';
import { FLAVOURS } from '../lib/flavours';
import { BallGlyph } from '../components/BallGlyph';
import { MagneticButton } from '../components/Magnetic';
import { IconBag } from '../components/Icons';
import { PACKS, netQty, perGlass, rupees, type PackId } from '../lib/product';


export function Shop({ bagRef, onAdded }: { bagRef: RefObject<HTMLButtonElement | null>; onAdded: (n: number) => void }) {
  const root = useRef<HTMLElement>(null);
  const [flavour, setFlavour] = useState(1);
  const [pack, setPack] = useState<PackId>('six');
  const current = PACKS.find((p) => p.id === pack)!;
  const [status, setStatus] = useState('');
  const fly = useRef<() => void>(() => {});
  const f = FLAVOURS[flavour];
  const pick = useRef({ pack, f });
  pick.current = { pack, f };

  useGSAP(
    (gsapCtx, contextSafe) =>
      deferSetup(gsapCtx, () => {
      gsap.from('.shop__visual, .shop__form > *', {
        autoAlpha: 0,
        y: 30,
        stagger: 0.08,
        duration: 0.8,
        scrollTrigger: { trigger: root.current, start: 'top 70%', toggleActions: 'play none none reverse' },
      });

      fly.current = contextSafe!(() => {
        const btn = root.current!.querySelector<HTMLElement>('.shop__add')!;
        const bag = bagRef.current;
        if (!bag) return;
        const from = btn.getBoundingClientRect();
        const to = bag.getBoundingClientRect();
        const size = 44;
        const dot = document.createElement('div');
        dot.className = 'fly-ball';
        dot.innerHTML = root.current!.querySelector('.shop__mini')!.innerHTML;
        document.body.appendChild(dot);
        const sx = from.left + from.width / 2 - size / 2;
        const sy = from.top + from.height / 2 - size / 2;
        const ex = to.left + to.width / 2 - size / 2;
        const ey = to.top + to.height / 2 - size / 2;
        const peak = Math.min(sy, ey) - 160;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const { pack, f } = pick.current;
        const count = bag.querySelector('.bag-button__count');
        const n = 1; // one box per add

        gsap
          .timeline({
            onComplete: () => {
              dot.remove();
              onAdded(n);
              gsap.fromTo(count, { scale: 1.9 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
              gsap.fromTo(bag, { rotation: -12 }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.35)' });
            },
          })
          .set(dot, { x: sx, y: sy, scale: 1 })
          .to(dot, { x: ex, duration: reduce ? 0 : 0.95, ease: 'power1.inOut' }, 0)
          .to(dot, { y: peak, duration: reduce ? 0 : 0.42, ease: 'power2.out' }, 0)
          .to(dot, { y: ey, duration: reduce ? 0 : 0.53, ease: 'power2.in' }, reduce ? 0 : 0.42)
          .to(dot, { scale: 0.4, rotation: 360, duration: reduce ? 0 : 0.95, ease: 'power1.in' }, 0);
        setStatus(`Added ${f.name}, ${PACKS.find((p) => p.id === pack)!.label.toLowerCase()} to your bag.`);
      });
    }),
    { scope: root },
  );

  return (
    <section id="shop" className="shop" ref={root} data-bg="#18110C" data-tone="dark" aria-labelledby="shop-title">
      <div className="shop__visual">
        <div className="shop__plate" style={{ background: `radial-gradient(circle at 50% 42%, ${f.colour}55, ${f.deep} 72%)` }}>
          <BallGlyph size={220} bottom={f.colour} title={`${f.name} ball`} />
        </div>
        <div className="shop__mini" aria-hidden="true">
          <BallGlyph size={44} bottom={f.colour} />
        </div>
      </div>

      <form
        className="shop__form"
        onSubmit={(e) => {
          e.preventDefault();
          fly.current();
        }}
      >
        <p className="eyebrow">10 · Shop</p>
        <h2 className="display display--md" id="shop-title">
          Bring home <em className="accent">a</em> box.
        </h2>

        <fieldset className="chips">
          <legend>Flavour</legend>
          {FLAVOURS.map((fl, i) => (
            <label className="chip" key={fl.id}>
              <input type="radio" name="shop-flavour" checked={flavour === i} onChange={() => setFlavour(i)} />
              <span>
                <i style={{ background: fl.colour }} aria-hidden="true" />
                {fl.name}
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className="chips">
          <legend>Pack size</legend>
          {PACKS.map((p) => (
            <label className="chip" key={p.id}>
              <input type="radio" name="shop-pack" checked={pack === p.id} onChange={() => setPack(p.id)} />
              <span>
                {p.label} <small>{rupees(p.price)}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="shop__price">
          <p>
            <span className="shop__mrp">{rupees(current.price)}</span>
            <span className="shop__small">
              MRP, inclusive of all taxes · Net qty {netQty(current.count)} · {rupees(perGlass(current))} a glass
            </span>
          </p>
        </div>

        <MagneticButton type="submit" className="btn btn--primary shop__add">
          <IconBag size={20} /> Add to bag
        </MagneticButton>
        <p className="shop__note">Demo store. Nothing is charged and nothing ships.</p>
        <p className="visually-hidden" role="status" aria-live="polite">
          {status}
        </p>
      </form>
    </section>
  );
}
