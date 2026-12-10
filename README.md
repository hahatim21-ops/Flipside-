# Flipside: put two and two together

A one-page site for **Flipside**, a concept coffee brand from Coorg (Kodagu), Karnataka. One palm-sized ball twists open into two sealed halves. The top half holds Coorg Arabica concentrate and the bottom half a flavour shot.

> A concept brand created for a university assignment on property rights. The FSSAI licence number on the pack reads "To be issued": a real number is never invented.

## Run it

You need Node 20 or later.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check, then production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

URL flags (handy for testing):

- `?no3d` skips the WebGL stage. All the DOM scenes still run.

Reduced motion is honoured automatically. With `prefers-reduced-motion: reduce` there are no pins, scrubs or smooth scrolling: content fades in and the 3D ball cross-fades between fixed poses.

## Stack

- Vite + React 19 + TypeScript.
- GSAP 3 + `@gsap/react` (`useGSAP` everywhere). All plugins are registered once in `src/lib/gsap.ts`: ScrollTrigger, ScrollSmoother, SplitText, Flip, Draggable, InertiaPlugin, Observer, DrawSVGPlugin, MorphSVGPlugin, ScrambleTextPlugin and CustomEase. It also defines the `house` and `stamp` eases.
- three + @react-three/fiber + drei for the ball.
- No other animation library. Every moving thing goes through GSAP. The 3D ball reads a plain state object (`src/lib/ballState.ts`) that GSAP tweens directly.

## How it is put together

| Path | What it does |
| --- | --- |
| `src/lib/gsap.ts` | Plugin registration, custom eases, the shared `gsap.matchMedia()` conditions (`isDesktop`, `isTablet`, `isPhone`, `reduceMotion`) |
| `src/lib/ballState.ts` | Ball state and `resolveBall()`. Each ScrollTrigger owns one progress value, and the pose is computed from all of them, so scroll order never matters |
| `src/lib/deferred.ts` | Runs each section's GSAP setup in its own task (top to bottom), then one debounced `ScrollTrigger.refresh()` |
| `src/three/` | The R3F stage. Split sphere, twist band with pull tab, brushed-foil seals, espresso and flavour liquids, foot ring, normal-mapped embossed wordmark, studio environment, contact shadows. It renders on demand from the GSAP ticker |
| `src/sections/` | The twelve scenes |
| `src/components/` | Preloader, cursor, magnetic button, header, SVG glass and custom 1.75px icons |

## Sections → GSAP skills and plugins

| # | Section | GSAP skills | Plugins / APIs |
| --- | --- | --- | --- |
| 1 | Preloader (`Preloader.tsx`) | gsap-timeline, gsap-plugins, gsap-react | DrawSVGPlugin (bean draws), MorphSVGPlugin (bean → circle), timeline counter 0–100, expanding disc reveal |
| 2 | Hero (`Hero.tsx`, `Magnetic.tsx`) | gsap-plugins, gsap-core, gsap-performance, gsap-react | SplitText (chars with line masks), `gsap.quickTo` for cursor tilt and the magnetic "Twist it open" button, ball intro tween, `data-speed` parallax |
| 3 | The twist (`Twist.tsx`) | gsap-scrolltrigger, gsap-timeline | Pinned, scrubbed timeline with labels (spin → band peels → halves separate → foils peel), captions, progress bar |
| 4 | 2 + 2 (`TwoPlusTwo.tsx`) | gsap-scrolltrigger, gsap-plugins | Pinned scrub, SplitText words and chars, kinetic type resolving into "1 perfect coffee" |
| 5 | How it works (`HowItWorks.tsx`, `Glass.tsx`) | gsap-scrolltrigger, gsap-timeline, gsap-utils | Pinned horizontal scroll with `containerAnimation`, per-panel scrubbed glass fills, a wave loop toggled by the pin, DrawSVGPlugin |
| 6 | Flavour picker (`Flavours.tsx`) | gsap-plugins, gsap-utils, gsap-react | Draggable + InertiaPlugin with snap, Flip for the name and tasting-notes swap, tweened ball colour and background, `gsap.utils.clamp` and `selector`, `contextSafe` handlers |
| 7 | Make one, the game (`Game.tsx`) | gsap-plugins, gsap-timeline, gsap-utils | Draggable halves with `hitTest`, a pour-and-fill timeline, `gsap.utils.random` bean confetti, keyboard path |
| 8 | Coorg (`Coorg.tsx`) | gsap-scrolltrigger, gsap-plugins | `data-speed` parallax hills (ScrollSmoother effects), mist loops, DrawSVGPlugin map of Karnataka, pin drop on Kodagu, GI badge stamped in with CustomEase `stamp` |
| 9 | Packaging (`Packaging.tsx`) | gsap-scrolltrigger, gsap-timeline | Pinned scrub. The carton slides in, the sleeve comes off, the lid lifts, six balls rise, then an exploded view with DrawSVG leader lines and labels |
| 10 | Property rights (`Rights.tsx`) | gsap-scrolltrigger, gsap-plugins | `ScrollTrigger.batch` card reveals, ScrambleTextPlugin labels |
| 10b | How we compare (`Compare.tsx`) | gsap-scrolltrigger, gsap-core | `ScrollTrigger.batch` table rows, staggered `scaleX` price-per-glass bars |
| 11 | Shop (`Shop.tsx`) | gsap-timeline, gsap-react | Arc flight of the ball to the bag, count bump, `contextSafe` click handlers. Demo only, no checkout |
| 12 | Footer (`Footer.tsx`) | gsap-plugins, gsap-utils | Observer-driven marquee whose speed and direction follow scroll velocity, `gsap.utils.clamp` |
| — | Global (`App.tsx`, `Cursor.tsx`, `lib/`) | gsap-scrolltrigger, gsap-plugins, gsap-core, gsap-performance, gsap-react | ScrollSmoother with `data-speed`, a background colour director from per-section ScrollTriggers, custom cursor (`quickTo`) that reads "drag" over Draggables, `gsap.matchMedia()` for desktop, tablet, phone and reduced motion, a single debounced refresh after fonts and 3D load |

Skill notes:

- **gsap-performance** shapes the whole site: transforms and opacity only, `quickTo` for pointer followers, deferred setup, an on-demand WebGL frame loop, and one debounced refresh.
- **gsap-frameworks** was not needed (React only).
- The **frontend-design** skill named in the brief was not installed, so the design system in `src/styles.css` was written by hand to the brief's palette and type spec.

## Theme

The site uses a dark theme: every section sets a dark `data-bg` and `data-tone="dark"`, text is cream (`--cream`, `--ink-2`), and the kraft carton keeps its printed brown ink.

## Product and pricing

All product facts live in `src/lib/product.ts`, so the pack, the shop and the comparison table always agree.

- Each ball holds 30 ml Coorg Arabica concentrate and 15 ml flavour shot (45 ml), which makes one 200 ml glass.
- Flavours: French Vanilla, Hazelnut, Salted Caramel, Mocha and Irish Cream (alcohol-free).
- Packs: a single ball for ₹150, a carton of 6 for ₹799 (₹133 a glass), a twin pack of 12 for ₹1,549 and an office box of 24 for ₹2,999. Shelf life is 9 months from packing.
- Positioning: the comparison section sets these prices against Blue Tokai Drop concentrate (5 × 20 ml, ₹250), Sleepy Owl cold-brew bags (3 bags, ₹300), Rage Coffee flavoured instant (50 g, ₹349), Nescafé ready-to-drink (180 ml, ₹45) and a typical metro café cold coffee (₹250–350). Competitor figures are indicative retail MRPs from brand sites and grocery apps (BigBasket, Zepto, Flipkart), checked December 2026.

## Performance notes

Lighthouse desktop, production build (`npm run build && npm run preview`), measured three times in a row: performance 94–95, accessibility 100, best practices 100. What got it there:

- Each section's GSAP setup runs in its own task, and a single `ScrollTrigger.refresh()` runs after setup and again at reveal.
- Shaders are compiled one mesh per task, asynchronously where `KHR_parallel_shader_compile` exists. three's environment (PMREM) filter shaders are warmed up asynchronously before the first lit frame.
- Phones get fewer sphere segments, a lower DPR and a light-panel studio in place of the HDR. Software WebGL gets standard materials in place of physical ones.
