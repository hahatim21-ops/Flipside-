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

/* ───────────── Abstract surface prints ─────────────
 * Each half is a 4:1 canvas wrapped once around the hemisphere (u = longitude).
 * Shapes are drawn at x, x - W and x + W so the seam at u = 0 stays invisible.
 */

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrapDraw(W: number, draw: (dx: number) => void) {
  draw(-W);
  draw(0);
  draw(W);
}

/** A wavy band around the sphere: integer cycles so it closes at the seam. */
function wavePath(ctx: CanvasRenderingContext2D, W: number, y: number, amp: number, cycles: number, phase: number, amp2 = 0) {
  ctx.beginPath();
  for (let x = 0; x <= W; x += 4) {
    const t = (x / W) * Math.PI * 2;
    const yy = y + Math.sin(t * cycles + phase) * amp + Math.sin(t * (cycles * 2 + 1) + phase * 1.7) * amp2;
    if (x === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
}

function bean(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.68, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = r * 0.16;
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, 0);
  ctx.bezierCurveTo(-r * 0.3, -r * 0.35, r * 0.3, r * 0.35, r * 0.8, 0);
  ctx.stroke();
  ctx.restore();
}

function finish(c: HTMLCanvasElement, colour: boolean) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/**
 * Coffee half: espresso-brown with terraced contour lines (the Coorg hills, seen from above),
 * caramel hairlines, scattered bean marks and crema flecks. The front (u = 0.25) keeps a
 * calm patch so the embossed wordmark stays readable.
 */
export function makeTopPrint() {
  const W = 2048;
  const H = 512;
  const rnd = seeded(7);
  const [c, ctx] = canvas(W, H);
  // Canvas top = pole, bottom = equator.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#5E391F');
  g.addColorStop(1, '#73482A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Broad tonal terraces near the equator.
  const terraces = ['#8C5B36', '#55321B', '#9A6840', '#5A341C'];
  terraces.forEach((col, i) => {
    ctx.fillStyle = col;
    wavePath(ctx, W, H * (0.52 + i * 0.12), 22 + i * 4, 3 + i, i * 1.3, 8);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.globalAlpha = 0.8;
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Contour hairlines.
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = H * (0.3 + i * 0.075);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(222,186,146,0.95)' : 'rgba(210,172,132,0.5)';
    ctx.lineWidth = i % 3 === 0 ? 4.5 : 2.2;
    wavePath(ctx, W, y, 10 + i * 2.2, 2 + (i % 4), i * 0.9, 5);
    ctx.stroke();
  }

  // Bean marks and crema flecks.
  for (let i = 0; i < 34; i++) {
    const x = rnd() * W;
    const y = H * (0.25 + rnd() * 0.72);
    const r = 13 + rnd() * 16;
    const rot = rnd() * Math.PI;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(222,186,146,0.85)' : 'rgba(40,22,12,0.75)';
    wrapDraw(W, (dx) => bean(ctx, x + dx, y, r, rot));
  }
  for (let i = 0; i < 420; i++) {
    const x = rnd() * W;
    const y = H * (0.15 + rnd() * 0.85);
    ctx.fillStyle = `rgba(236,214,186,${0.12 + rnd() * 0.3})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + rnd() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Calm patch behind the wordmark (front of the dome), feathered.
  const cx = W * 0.25;
  const cy = H * 0.52;
  const patch = ctx.createRadialGradient(cx, cy, 10, cx, cy, 250);
  patch.addColorStop(0, 'rgba(107,66,38,1)');
  patch.addColorStop(0.62, 'rgba(107,66,38,0.96)');
  patch.addColorStop(1, 'rgba(107,66,38,0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.62);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = patch;
  ctx.fillRect(cx - 260, cy - 260, 520, 520);
  ctx.restore();
  // A thin caramel ring frames the logo seat like a stamp.
  ctx.strokeStyle = 'rgba(200,162,124,0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 228, 140, 0, 0, Math.PI * 2);
  ctx.stroke();
  return finish(c, true);
}

/**
 * Flavour half: a greyscale print (the flavour colour tints it): swirling pour waves near
 * the band, terrazzo flecks below. White = full flavour colour, grey = shade.
 */
export function makeBottomPrint() {
  const W = 2048;
  const H = 512;
  const rnd = seeded(23);
  const [c, ctx] = canvas(W, H);
  // Canvas top = equator, bottom = foot.
  ctx.fillStyle = 'rgb(228,228,228)';
  ctx.fillRect(0, 0, W, H);

  // Pour waves: alternating light and shaded ribbons.
  const ribbons = [
    { y: 0.16, a: 26, cyc: 2, fill: 'rgb(255,255,255)' },
    { y: 0.3, a: 34, cyc: 3, fill: 'rgb(176,176,176)' },
    { y: 0.46, a: 30, cyc: 2, fill: 'rgb(248,248,248)' },
    { y: 0.62, a: 24, cyc: 4, fill: 'rgb(186,186,186)' },
  ];
  ribbons.forEach((r, i) => {
    ctx.fillStyle = r.fill;
    wavePath(ctx, W, H * r.y, r.a, r.cyc, i * 1.9, 9);
    const back = H * (r.y + 0.09);
    for (let x = W; x >= 0; x -= 4) {
      const t = (x / W) * Math.PI * 2;
      ctx.lineTo(x, back + Math.sin(t * r.cyc + i * 1.9 + 0.8) * r.a * 0.8);
    }
    ctx.closePath();
    ctx.fill();
  });

  // Hairline swirls.
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,1)' : 'rgba(110,110,110,0.7)';
    ctx.lineWidth = i % 2 ? 3.6 : 2.2;
    wavePath(ctx, W, H * (0.1 + i * 0.11), 18 + i * 3, 3 + (i % 3), i * 1.1, 6);
    ctx.stroke();
  }

  // Terrazzo chips.
  for (let i = 0; i < 150; i++) {
    const x = rnd() * W;
    const y = H * (0.35 + rnd() * 0.6);
    const r = 3 + rnd() * 9;
    const rot = rnd() * Math.PI;
    const v = rnd() > 0.45 ? 255 : 130 + Math.round(rnd() * 30);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    wrapDraw(W, (dx) => {
      ctx.save();
      ctx.translate(x + dx, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.3);
      ctx.lineTo(r * 0.2, -r * 0.8);
      ctx.lineTo(r, r * 0.1);
      ctx.lineTo(-r * 0.1, r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }
  return finish(c, true);
}
