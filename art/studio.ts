/**
 * Art studio — renders the site's original artwork (hero posters, desk
 * visuals, article covers) deterministically in a browser canvas.
 *   npx esbuild art/studio.ts --bundle --outfile=art/dist/studio.js
 *   python3 art/render.py
 */
import { mountYieldSurface } from '../src/lib/three/yieldSurface';
import { geoOrthographic, geoPath, geoGraticule10, geoInterpolate, geoEquirectangular } from 'd3-geo';
import { feature } from 'topojson-client';
// @ts-expect-error json import
import land110 from 'world-atlas/land-50m.json';

const C = {
  ink: '#07111f',
  navy: '#081426',
  navy3: '#13284a',
  emerald: '#086430',
  emerald2: '#0b7d3d',
  signal: '#b4f34b',
  paper: '#f3f0e9',
  mist: '#a9b3c2',
};

const params = new URLSearchParams(location.search);
const piece = params.get('piece') ?? 'hero';
const W = Number(params.get('w') ?? 1600);
const H = Number(params.get('h') ?? 1000);

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas2d() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H; c.id = 'art';
  document.body.appendChild(c);
  return c.getContext('2d')!;
}

function bg(ctx: CanvasRenderingContext2D, glow: [number, number, string, number][]) {
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, H);
  for (const [x, y, color, r] of glow) {
    const g = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * Math.max(W, H));
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(7,17,31,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

function grain(ctx: CanvasRenderingContext2D, amount = 14) {
  const img = ctx.getImageData(0, 0, W, H);
  const r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

function mono(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left') {
  ctx.font = `500 ${size}px "JetBrains Mono"`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

const ns = (m: number, b0: number, b1: number, b2: number, tau: number) => {
  const x = m / tau; const f = (1 - Math.exp(-x)) / x;
  return b0 + b1 * f + b2 * (f - Math.exp(-x));
};

// ── Pieces ────────────────────────────────────────────────────────────────
function hero() {
  const c = document.createElement('canvas');
  c.id = 'art';
  c.style.width = `${W}px`; c.style.height = `${H}px`;
  c.width = W; c.height = H;
  document.body.style.background = C.ink;
  document.body.appendChild(c);
  mountYieldSurface(c, { stillTime: Number(params.get('t') ?? 31), pixelRatio: 1, lines: 46, points: 180 });
}

function bonds() {
  const ctx = canvas2d();
  bg(ctx, [[0.78, 0.25, 'rgba(11,125,61,0.38)', 0.7], [0.1, 0.95, 'rgba(19,40,74,0.9)', 0.6]]);
  const r = rng(11);
  const pad = W * 0.08;
  const x0 = pad, x1 = W - pad, yBase = H * 0.78, yTop = H * 0.22;
  const xAt = (m: number) => x0 + Math.sqrt(m / 30) * (x1 - x0);
  // gridlines
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  const tenors = [1, 2, 5, 10, 20, 30];
  for (const m of tenors) { ctx.beginPath(); ctx.moveTo(xAt(m), yTop - 40); ctx.lineTo(xAt(m), yBase + 30); ctx.stroke(); }
  for (let k = 0; k <= 4; k++) { const y = yTop + ((yBase - yTop) * k) / 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  // curve family
  const N = 70;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const b0 = 0.55 + 0.25 * Math.sin(t * 5.1) + r() * 0.05;
    const b1 = -0.45 + 0.4 * Math.sin(t * 3.3 + 1);
    const b2 = 0.6 * Math.sin(t * 2.2 + 0.4);
    ctx.beginPath();
    for (let s = 0; s <= 240; s++) {
      const m = 0.1 + (s / 240) * 29.9;
      const y = yBase - (ns(m, b0, b1, b2, 2.5) + 0.1) * (yBase - yTop);
      s === 0 ? ctx.moveTo(xAt(m), y) : ctx.lineTo(xAt(m), y);
    }
    const front = i === N - 1;
    ctx.strokeStyle = front ? C.signal : `rgba(${Math.round(40 + 140 * t)},${Math.round(150 + 90 * t)},${Math.round(110 - 30 * t)},${0.08 + 0.35 * t * t})`;
    ctx.lineWidth = front ? 3 : 1;
    if (front) { ctx.shadowColor = 'rgba(180,243,75,0.6)'; ctx.shadowBlur = 24; }
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (front) {
      for (const m of tenors) {
        const y = yBase - (ns(m, b0, b1, b2, 2.5) + 0.1) * (yBase - yTop);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(xAt(m), y, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.signal; ctx.lineWidth = 2.5; ctx.stroke();
      }
    }
  }
  for (const m of tenors) mono(ctx, `${m}Y`, xAt(m), yBase + 70, W * 0.016, 'rgba(169,179,194,0.8)', 'center');
  mono(ctx, 'FGN TERM STRUCTURE · ILLUSTRATIVE', x0, yTop - 70, W * 0.013, 'rgba(169,179,194,0.7)');
  grain(ctx);
}

function tbills() {
  const ctx = canvas2d();
  bg(ctx, [[0.5, 0.1, 'rgba(11,125,61,0.32)', 0.65], [0.95, 0.9, 'rgba(19,40,74,0.9)', 0.5]]);
  // isometric slabs: three columns for 91 / 182 / 364 day bills
  const iso = (x: number, y: number, z: number) => [W * 0.5 + (x - y) * W * 0.05, H * 0.72 + (x + y) * W * 0.025 - z * H * 0.045];
  const cols = [{ x: -3.6, h: 4, label: '91D' }, { x: 0, h: 7, label: '182D' }, { x: 3.6, h: 11, label: '364D' }];
  const face = (pts: number[][], fill: string, stroke: string) => {
    ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke();
  };
  // floor grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  for (let g = -6; g <= 6; g++) {
    let [a, b] = iso(g, -6, 0); let [c2, d] = iso(g, 6, 0); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke();
    [a, b] = iso(-6, g, 0); [c2, d] = iso(6, g, 0); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke();
  }
  cols.forEach((col, ci) => {
    for (let z = 0; z < col.h; z++) {
      const s = 0.85, zz = z * 0.62, th = 0.42;
      const top = [iso(col.x - s, -s, zz + th), iso(col.x + s, -s, zz + th), iso(col.x + s, s, zz + th), iso(col.x - s, s, zz + th)];
      const left = [iso(col.x - s, s, zz), iso(col.x + s, s, zz), iso(col.x + s, s, zz + th), iso(col.x - s, s, zz + th)];
      const right = [iso(col.x + s, -s, zz), iso(col.x + s, s, zz), iso(col.x + s, s, zz + th), iso(col.x + s, -s, zz + th)];
      const last = z === col.h - 1;
      const a = 0.25 + 0.6 * (z / col.h);
      face(left, `rgba(8,100,48,${a * 0.9})`, 'rgba(180,243,75,0.25)');
      face(right, `rgba(19,40,74,${0.7 + a * 0.3})`, 'rgba(180,243,75,0.2)');
      face(top, last ? C.signal : `rgba(11,125,61,${a})`, last ? C.signal : 'rgba(180,243,75,0.35)');
    }
    const [lx, ly] = iso(col.x, 0, col.h * 0.62 + 1.4);
    mono(ctx, col.label, lx, ly, W * 0.02, ci === 2 ? C.signal : '#dfe6ee', 'center');
  });
  mono(ctx, 'NTB TENORS · ACTUAL/365', W * 0.08, H * 0.12, W * 0.013, 'rgba(169,179,194,0.7)');
  grain(ctx);
}

function moneyMarket() {
  const ctx = canvas2d();
  bg(ctx, [[0.15, 0.5, 'rgba(11,125,61,0.35)', 0.5], [0.85, 0.5, 'rgba(19,60,110,0.55)', 0.5]]);
  const r = rng(21);
  const A = [W * 0.16, H * 0.5], B = [W * 0.84, H * 0.5];
  for (let i = 0; i < 220; i++) {
    const t = i / 219;
    const spread = (t - 0.5) * H * 0.95;
    const wob = (r() - 0.5) * H * 0.08;
    ctx.beginPath();
    ctx.moveTo(A[0], A[1] + (r() - 0.5) * 18);
    ctx.bezierCurveTo(W * 0.38, A[1] + spread + wob, W * 0.62, B[1] - spread * 0.85 - wob, B[0], B[1] + (r() - 0.5) * 18);
    const g = ctx.createLinearGradient(A[0], 0, B[0], 0);
    const alpha = 0.05 + 0.22 * Math.pow(1 - Math.abs(t - 0.5) * 2, 2);
    g.addColorStop(0, `rgba(11,125,61,${alpha * 1.6})`);
    g.addColorStop(0.5, `rgba(180,243,75,${alpha})`);
    g.addColorStop(1, `rgba(120,170,230,${alpha * 1.3})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // particles along strands
  for (let i = 0; i < 380; i++) {
    const t = r();
    const x = A[0] + (B[0] - A[0]) * t;
    const env = Math.sin(Math.PI * t);
    const y = H * 0.5 + (r() - 0.5) * H * 0.75 * env;
    ctx.fillStyle = `rgba(180,243,75,${0.2 + r() * 0.7})`;
    ctx.beginPath(); ctx.arc(x, y, r() * 2.2 + 0.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const [p, label] of [[A, 'ISSUER'], [B, 'TREASURY']] as const) {
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(p[0], p[1], 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.signal; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = C.signal; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, Math.PI * 2); ctx.fill();
    mono(ctx, label, p[0], p[1] + 74, W * 0.014, '#dfe6ee', 'center');
  }
  mono(ctx, 'T+0 · T+1 · T+2', W * 0.5, H * 0.1, W * 0.013, 'rgba(169,179,194,0.7)', 'center');
  grain(ctx);
}

function eurobonds() {
  const ctx = canvas2d();
  bg(ctx, [[0.5, 0.55, 'rgba(11,125,61,0.28)', 0.55]]);
  const lagos: [number, number] = [3.38, 6.52];
  const proj = geoOrthographic().rotate([-8, -18]).translate([W * 0.5, H * 0.56]).scale(H * 0.46).clipAngle(90);
  const path = geoPath(proj, ctx);
  // sphere
  ctx.beginPath(); path({ type: 'Sphere' } as never);
  const sg = ctx.createRadialGradient(W * 0.42, H * 0.4, 0, W * 0.5, H * 0.56, H * 0.5);
  sg.addColorStop(0, 'rgba(19,40,74,0.95)'); sg.addColorStop(1, 'rgba(8,20,38,0.95)');
  ctx.fillStyle = sg; ctx.fill();
  ctx.strokeStyle = 'rgba(180,243,75,0.25)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); path(geoGraticule10()); ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1; ctx.stroke();
  // dotted land
  const landGeo = feature(land110 as never, (land110 as { objects: { land: never } }).objects.land) as never;
  // rasterise land once in equirectangular space, then sample it — far faster than point-in-polygon
  const mw = 1440, mh = 720;
  const mask = document.createElement('canvas'); mask.width = mw; mask.height = mh;
  const mctx = mask.getContext('2d')!;
  const eq = geoEquirectangular().translate([mw / 2, mh / 2]).scale(mw / (2 * Math.PI));
  mctx.fillStyle = '#fff'; mctx.beginPath(); geoPath(eq, mctx)(landGeo); mctx.fill();
  const md = mctx.getImageData(0, 0, mw, mh).data;
  const isLand = (lon: number, lat: number) => {
    const x = Math.floor(((lon + 180) / 360) * mw), y = Math.floor(((90 - lat) / 180) * mh);
    return md[(Math.min(mh - 1, Math.max(0, y)) * mw + Math.min(mw - 1, Math.max(0, x))) * 4] > 128;
  };
  const step = 1.6;
  for (let lat = -80; lat <= 85; lat += step) {
    for (let lon = -180; lon < 180; lon += step / Math.max(0.3, Math.cos((lat * Math.PI) / 180))) {
      if (!isLand(lon, lat)) continue;
      const p = proj([lon, lat]);
      if (!p) continue;
      const rot = proj.rotate();
      // skip back hemisphere
      const lam = ((lon + rot[0]) * Math.PI) / 180, phi = (lat * Math.PI) / 180, phi0 = (-rot[1] * Math.PI) / 180;
      const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lam);
      if (cosc < 0) continue;
      ctx.fillStyle = `rgba(169,200,190,${0.18 + 0.5 * cosc})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], 1.9, 0, Math.PI * 2); ctx.fill();
    }
  }
  const dests: [string, [number, number]][] = [['LONDON', [-0.12, 51.5]], ['NEW YORK', [-74, 40.7]], ['JOHANNESBURG', [28.0, -26.2]], ['DUBAI', [55.3, 25.2]]];
  for (const [name, d] of dests) {
    const interp = geoInterpolate(lagos, d);
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const [lo, la] = interp(t);
      const p = proj([lo, la]);
      if (!p) continue;
      const lift = Math.sin(Math.PI * t) * H * 0.06;
      const cx = W * 0.5, cy = H * 0.56;
      const dx = p[0] - cx, dy = p[1] - cy, len = Math.hypot(dx, dy) || 1;
      const x = p[0] + (dx / len) * lift, y = p[1] + (dy / len) * lift;
      started ? ctx.lineTo(x, y) : (ctx.moveTo(x, y), (started = true));
    }
    ctx.strokeStyle = 'rgba(180,243,75,0.85)'; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(180,243,75,0.7)'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
    const p = proj(d);
    if (p) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2); ctx.fill(); mono(ctx, name, p[0] + 12, p[1] - 10, W * 0.011, 'rgba(230,236,242,0.85)'); }
  }
  const lp = proj(lagos)!;
  ctx.fillStyle = C.signal; ctx.beginPath(); ctx.arc(lp[0], lp[1], 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(180,243,75,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lp[0], lp[1], 22, 0, Math.PI * 2); ctx.stroke();
  mono(ctx, 'LAGOS', lp[0] + 30, lp[1] + 6, W * 0.014, C.signal);
  grain(ctx);
}

/** Editorial cover: one figure from the article, a fine chart line, the category. */
function cover() {
  const ctx = canvas2d();
  const variant = params.get('v') ?? 'a';
  const figure = params.get('fig') ?? '';
  const caption = params.get('cap') ?? '';
  const kicker = params.get('k') ?? '';
  const palettes: Record<string, [string, string, number, number]> = {
    a: ['rgba(11,125,61,0.45)', 'rgba(19,40,74,0.8)', 0.85, 0.15],
    b: ['rgba(19,70,120,0.55)', 'rgba(11,125,61,0.35)', 0.15, 0.2],
    c: ['rgba(11,125,61,0.38)', 'rgba(40,60,100,0.6)', 0.7, 0.85],
    d: ['rgba(180,243,75,0.16)', 'rgba(19,40,74,0.9)', 0.2, 0.8],
  };
  const [g1, g2, gx, gy] = palettes[variant] ?? palettes.a;
  bg(ctx, [[gx, gy, g1, 0.7], [1 - gx, 1 - gy, g2, 0.6]]);
  const r = rng(variant.charCodeAt(0) * 13);
  // chart line rising across lower third
  const pts: [number, number][] = [];
  let y = H * (0.72 + r() * 0.06);
  for (let i = 0; i <= 60; i++) {
    const x = W * 0.06 + (i / 60) * W * 0.88;
    y += (r() - (variant === 'b' ? 0.6 : 0.42)) * H * 0.03;
    y = Math.max(H * 0.5, Math.min(H * 0.9, y));
    pts.push([x, y]);
  }
  const area = ctx.createLinearGradient(0, H * 0.5, 0, H);
  area.addColorStop(0, 'rgba(180,243,75,0.18)'); area.addColorStop(1, 'rgba(180,243,75,0)');
  ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.lineTo(pts.at(-1)![0], H); ctx.lineTo(pts[0][0], H); ctx.closePath(); ctx.fillStyle = area; ctx.fill();
  ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.strokeStyle = C.signal; ctx.lineWidth = 3; ctx.stroke();
  const [ex, ey] = pts.at(-1)!;
  ctx.fillStyle = C.signal; ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.fill();
  // horizontal rules
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
  for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(W * 0.06, (H * k) / 5); ctx.lineTo(W * 0.94, (H * k) / 5); ctx.stroke(); }
  mono(ctx, kicker.toUpperCase(), W * 0.06, H * 0.12, W * 0.015, 'rgba(169,179,194,0.85)');
  ctx.font = `400 ${W * 0.13}px "Inter Tight"`;
  ctx.letterSpacing = `${-W * 0.006}px`;
  ctx.fillStyle = '#f3f0e9';
  ctx.textAlign = 'left';
  ctx.fillText(figure, W * 0.055, H * 0.4);
  ctx.letterSpacing = '0px';
  ctx.font = `italic 400 ${W * 0.034}px "Instrument Serif"`;
  ctx.fillStyle = C.signal;
  ctx.fillText(caption, W * 0.06, H * 0.49);
  grain(ctx, 10);
}

function og() {
  const gl = document.createElement('canvas');
  gl.width = W; gl.height = H; gl.style.width = `${W}px`; gl.style.height = `${H}px`;
  gl.style.position = 'absolute'; gl.style.left = '-9999px';
  document.body.appendChild(gl);
  mountYieldSurface(gl, { stillTime: 31, pixelRatio: 1, lines: 46, points: 180 });
  const ctx = canvas2d();
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.9; ctx.drawImage(gl, W * 0.18, H * 0.02, W, H); ctx.globalAlpha = 1;
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(7,17,31,1)'); g.addColorStop(0.5, 'rgba(7,17,31,0.75)'); g.addColorStop(1, 'rgba(7,17,31,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // emblem
  const s = 0.075, ox = 72, oy = 70;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  ctx.fillStyle = '#2fae62';
  const poly = (pts: number[]) => { ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) (i ? ctx.lineTo(pts[i], pts[i + 1]) : ctx.moveTo(pts[i], pts[i + 1])); ctx.closePath(); ctx.fill(); };
  poly([0,19,400,19,400,152,349,137,349,67,136,67]); poly([960,19,560,19,560,152,611,137,611,67,824,67]);
  ctx.fillStyle = '#ffffff'; ctx.fill(new Path2D('M480,2 L401,70 L401,150 L409,145 L409,74 L480,14 L551,74 L551,145 L559,150 L559,70 Z')); ctx.fill(new Path2D('M480,74 L409,145 L415,150 L480,85 L545,150 L551,145 Z'));
  ctx.restore();
  ctx.font = '600 20px "Inter Tight"'; ctx.letterSpacing = '3px'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.fillText('KROSK PARTNERS', ox + 90, oy + 12);
  ctx.letterSpacing = '-3.5px'; ctx.font = '400 84px "Inter Tight"'; ctx.fillStyle = '#ffffff';
  ctx.fillText('Fixed income liquidity,', 68, 330); ctx.fillText('brokered with', 68, 418);
  const bw = ctx.measureText('brokered with ').width;
  ctx.font = 'italic 400 92px "Instrument Serif"'; ctx.letterSpacing = '-1px'; ctx.fillStyle = C.signal;
  ctx.fillText('discretion.', 68 + bw + 6, 418);
  ctx.letterSpacing = '1px';
  mono(ctx, 'FMDQ ASSOCIATE MEMBER · INTER-DEALER BROKER · LAGOS', 72, 548, 18, 'rgba(169,179,194,0.9)');
}

async function main() {
  await document.fonts.ready;
  await Promise.all(['500 20px "JetBrains Mono"', '400 20px "Inter Tight"', 'italic 400 20px "Instrument Serif"'].map((f) => document.fonts.load(f)));
  ({ og, hero, bonds, tbills, 'money-market': moneyMarket, eurobonds, cover } as Record<string, () => void>)[piece]();
  document.body.dataset.done = '1';
}
main();
