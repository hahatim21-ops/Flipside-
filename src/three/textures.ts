import * as THREE from 'three';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!] as const;
}

/** Turns a greyscale height canvas into a tangent-space normal map. */
function heightToNormal(src: HTMLCanvasElement, strength: number, wrapX = true) {
  const w = src.width;
  const h = src.height;
  const sctx = src.getContext('2d')!;
  const hd = sctx.getImageData(0, 0, w, h).data;
  const [out, octx] = canvas(w, h);
  const img = octx.createImageData(w, h);
  const H = (x: number, y: number) => {
    if (wrapX) x = (x + w) % w;
    else x = Math.max(0, Math.min(w - 1, x));
    y = Math.max(0, Math.min(h - 1, y));
    return hd[(y * w + x) * 4] / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * strength;
      const dy = (H(x, y + 1) - H(x, y - 1)) * strength;
      // Canvas y runs down, texture v runs up: -dh/dv = +dh/dy.
      let nx = -dx;
      let ny = dy;
      let nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l;
      ny /= l;
      nz /= l;
      const i = (y * w + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Embossed "flipside" wordmark on the brown dome (front = u 0.25). */
export function makeEmbossNormal() {
  const W = 1024;
  const H = W / 4;
  const k = W / 2048;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  ctx.filter = `blur(${2.4 * k}px)`;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${92 * k}px "Bricolage Grotesque", "Arial Black", sans-serif`;
  ctx.fillText('flipside', W * 0.25, H * 0.64);
  // A small debossed ring above the wordmark, like a moulded logo seat.
  ctx.filter = `blur(${1.6 * k}px)`;
  ctx.lineWidth = 7 * k;
  ctx.strokeStyle = '#fff';
  ctx.beginPath();
  ctx.arc(W * 0.25, H * 0.39, 26 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W * 0.25 - 26 * k, H * 0.39);
  ctx.lineTo(W * 0.25 + 26 * k, H * 0.39);
  ctx.stroke();
  return heightToNormal(c, 3.2);
}

/** A flat 1x1 normal map, so the emboss can be swapped in later without a shader recompile. */
export function makeFlatNormal() {
  const t = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
}

/** Vertical knurling for the twist band's grip. */
export function makeKnurlNormal() {
  const [c, ctx] = canvas(1024, 32);
  for (let x = 0; x < 1024; x++) {
    const v = 0.5 + 0.5 * Math.sin((x / 1024) * Math.PI * 2 * 140);
    const g = Math.round(v * 255);
    ctx.fillStyle = `rgb(${g},${g},${g})`;
    ctx.fillRect(x, 0, 1, 32);
  }
  const t = heightToNormal(c, 1.6);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** Brushed aluminium: roughness streaks plus a printed label. */
export function makeFoil(label: string, ink: string) {
  const S = 512;
  const [rc, rctx] = canvas(S, S);
  rctx.fillStyle = 'rgb(120,120,120)';
  rctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const y = Math.random() * S;
    const g = 70 + Math.random() * 120;
    rctx.strokeStyle = `rgba(${g},${g},${g},${0.25 + Math.random() * 0.4})`;
    rctx.lineWidth = Math.random() * 1.4 + 0.3;
    rctx.beginPath();
    const x = Math.random() * S;
    rctx.moveTo(x, y);
    rctx.lineTo(x + 40 + Math.random() * 260, y + (Math.random() - 0.5) * 2);
    rctx.stroke();
  }
  const rough = new THREE.CanvasTexture(rc);
  rough.colorSpace = THREE.NoColorSpace;

  const [mc, mctx] = canvas(S, S);
  const grad = mctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#d9dcdf');
  grad.addColorStop(0.5, '#c4c8cc');
  grad.addColorStop(1, '#dfe2e4');
  mctx.fillStyle = grad;
  mctx.fillRect(0, 0, S, S);
  mctx.fillStyle = ink;
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';
  mctx.font = '800 54px "Bricolage Grotesque", "Arial Black", sans-serif';
  mctx.fillText('flipside', S / 2, S / 2 - 22);
  mctx.font = '600 22px Inter, Arial, sans-serif';
  mctx.fillText(label.toUpperCase(), S / 2, S / 2 + 30);
  mctx.lineWidth = 3;
  mctx.strokeStyle = ink;
  mctx.beginPath();
  mctx.arc(S / 2, S / 2, S / 2 - 30, 0, Math.PI * 2);
  mctx.stroke();
  // Peel corner arrowhead (drawn, not a glyph).
  mctx.beginPath();
  mctx.moveTo(S - 70, S / 2 - 12);
  mctx.lineTo(S - 52, S / 2);
  mctx.lineTo(S - 70, S / 2 + 12);
  mctx.stroke();
  const map = new THREE.CanvasTexture(mc);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, rough };
}

/* ───────────── Aura prints ─────────────
 * Soft, out-of-focus colour fields with print grain, like a gradient-printed
 * soft-touch carton. Each half is a 4:1 canvas wrapped once around the
 * hemisphere (u = longitude); blooms are drawn at x - W, x and x + W so the
 * seam at u = 0 never shows.
 */

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface Bloom {
  x: number;
  y: number;
  rx: number;
  ry: number;
  colour: string;
  alpha: number;
}

function bloom(ctx: CanvasRenderingContext2D, W: number, b: Bloom) {
  for (const dx of [-W, 0, W]) {
    ctx.save();
    ctx.translate(b.x + dx, b.y);
    ctx.scale(b.rx / b.ry, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, b.ry);
    g.addColorStop(0, b.colour);
    g.addColorStop(0.35, b.colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = b.alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, b.ry, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Fine print grain: a tiled noise layer, cheap to lay over a large canvas. */
function grain(ctx: CanvasRenderingContext2D, W: number, H: number, amount: number, seed: number) {
  const T = 256;
  const [tile, tctx] = canvas(T, T);
  const img = tctx.createImageData(T, T);
  const rnd = seeded(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = rnd() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = amount;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(tile, 'repeat')!;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Soften everything once, like a lens pulled out of focus. */
function soften(c: HTMLCanvasElement, px: number) {
  const [out, octx] = canvas(c.width, c.height);
  octx.filter = `blur(${px}px)`;
  // Draw shifted copies so the blur also wraps across the seam.
  for (const dx of [-c.width, 0, c.width]) octx.drawImage(c, dx, 0);
  return out;
}

function finish(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/**
 * Coffee half: deep espresso with out-of-focus blooms of caramel, amber and a
 * low ember red, finished with grain. The wordmark is a blind emboss on top.
 */
export function makeTopPrint() {
  const W = 2048;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  // Canvas top = pole, bottom = equator.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2A160C');
  g.addColorStop(0.55, '#4A2816');
  g.addColorStop(1, '#5C341C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const blooms: Bloom[] = [
    // Front of the dome (u = 0.25 → x ≈ 512): a hot ember glow under the wordmark.
    { x: 560, y: 430, rx: 380, ry: 230, colour: '#D9682A', alpha: 0.75 },
    { x: 640, y: 490, rx: 220, ry: 130, colour: '#F4A050', alpha: 0.5 },
    { x: 300, y: 260, rx: 380, ry: 220, colour: '#5E160E', alpha: 0.95 },
    { x: 820, y: 250, rx: 300, ry: 200, colour: '#2A1209', alpha: 0.8 },
    { x: 980, y: 300, rx: 380, ry: 260, colour: '#2A1209', alpha: 0.85 },
    { x: 1250, y: 420, rx: 460, ry: 240, colour: '#B4482A', alpha: 0.7 },
    { x: 1500, y: 200, rx: 360, ry: 220, colour: '#D88A50', alpha: 0.5 },
    { x: 1840, y: 380, rx: 420, ry: 260, colour: '#8E2A18', alpha: 0.9 },
    { x: 60, y: 460, rx: 300, ry: 200, colour: '#D8813C', alpha: 0.75 },
    { x: 760, y: 90, rx: 520, ry: 150, colour: '#1F0E07', alpha: 0.85 },
    { x: 1660, y: 70, rx: 520, ry: 150, colour: '#24110A', alpha: 0.85 },
  ];
  blooms.forEach((b) => bloom(ctx, W, b));
  const soft = soften(c, 38);
  const sctx = soft.getContext('2d')!;
  grain(sctx, W, H, 0.22, 11);
  return finish(soft);
}

/**
 * Flavour half: near-white field with light blooms and soft shade, so the
 * flavour colour (material colour) reads through it as a rich, uneven aura.
 */
export function makeBottomPrint() {
  const W = 2048;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  // Canvas top = equator, bottom = foot.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#F4F2EE');
  g.addColorStop(1, '#B9B5AE');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const blooms: Bloom[] = [
    // White blooms carry the full flavour colour; grey ones shade it; the coral
    // bloom turns rusty on sage and peachy on cream, like a second ink.
    { x: 520, y: 140, rx: 460, ry: 240, colour: '#FFFFFF', alpha: 1 },
    { x: 700, y: 330, rx: 300, ry: 200, colour: '#FF8E6E', alpha: 0.75 },
    { x: 1050, y: 230, rx: 420, ry: 260, colour: '#6E6A64', alpha: 0.75 },
    { x: 1400, y: 120, rx: 500, ry: 230, colour: '#FFFFFF', alpha: 0.95 },
    { x: 1700, y: 360, rx: 360, ry: 220, colour: '#FF9C7A', alpha: 0.6 },
    { x: 1960, y: 200, rx: 360, ry: 240, colour: '#77726B', alpha: 0.7 },
    { x: 180, y: 380, rx: 420, ry: 200, colour: '#8A847C', alpha: 0.6 },
    { x: 260, y: 90, rx: 300, ry: 160, colour: '#FFF3E2', alpha: 0.9 },
  ];
  blooms.forEach((b) => bloom(ctx, W, b));
  const soft = soften(c, 38);
  const sctx = soft.getContext('2d')!;
  grain(sctx, W, H, 0.18, 29);
  return finish(soft);
}
