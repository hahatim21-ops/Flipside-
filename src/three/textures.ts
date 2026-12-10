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
