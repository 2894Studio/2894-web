"use client";
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
const RenderTarget = { current: () => "preview", canvas: "canvas" };
const { useEffect, useMemo, useRef } = React;
const DEFAULT_COLORS = { sun: "#FFC77D", star: "#94CCF4", horizon: "#0D3148" };
const DEFAULT_BACKGROUND = "#000308";
const DEFAULT_STREAMS = { stars: 5, dust: 5, spread: 5, sky: 5 };
const DEFAULT_STAR_SIZE = 100;
const DEFAULT_SCALE = 100;
const DEFAULT_LOOK = { glow: 5, flares: 5, twinkle: 5, meteors: 3, sunActivity: 3 };
const DEFAULT_PLACEMENT = { x: 0, y: 0, angle: 0, tilt: 0 };
const DEFAULT_ENTRANCE = { animate: true, delay: 0, duration: 3.3 };
const DEFAULT_INTERACTION = {
  drag: true,
  hover: 5,
  press: "gather",
  trail: true,
  parallax: 4,
  scroll: true
};
const DEFAULT_SPEED = 5;
const DEFAULT_ADVANCED = {
  threshold: 0.62,
  smoothing: 0.18,
  bloomRadius: 0.72,
  exposure: 1,
  depth: 1.4,
  bunching: 0.08,
  taper: 0.12,
  scatter: 0.36,
  flareSize: 100,
  sunHeat: 0.12,
  whirlTime: 8.4,
  edgeFade: 12,
  maxPixelRatio: 2
};
const REF_W = 1358;
const REF_H = 764;
const REF_ASPECT = REF_W / REF_H;
const WORLD_H = 10.9;
const PXW = WORLD_H / REF_H;
const TAU = Math.PI * 2;
function stage(x, y, z = 0) {
  return [PXW * (x - REF_W / 2), PXW * (REF_H / 2 - y), z];
}
const PATHS = [
  { pts: [-110, 420, 80, 191, 303, 78, 523, 98, 682, 103, 800, 166, 859, 251], depth: 0.22, phase: 0.16, speed: 0.025, strong: true, gold: true, followup: 0 },
  { pts: [-96, 430, 91, 202, 311, 90, 530, 110, 688, 115, 806, 178, 859, 251], depth: -0.16, phase: 0.72, speed: -0.018, strong: false, gold: true, followup: 0 },
  { pts: [1468, 350, 1273, 557, 1050, 690, 830, 666, 670, 662, 544, 619, 472, 530], depth: 0.24, phase: 0.38, speed: 0.021, strong: true, gold: false, endWidth: 0.22, followup: 0.6 },
  { pts: [1454, 340, 1262, 546, 1042, 678, 823, 654, 664, 650, 538, 607, 472, 530], depth: -0.18, phase: 0.58, speed: -0.016, strong: false, gold: false, endWidth: 0.22, followup: 0.6 }
];
const HERO_COLOR_PICK = [0.08, 0.58, 0.22, 0.68];
const GOLD_TAIL = [-110, 420, 80, 191, 303, 78, 523, 98];
const BLUE_TAIL = [1468, 350, 1273, 557, 1050, 690, 830, 666];
const SUN_AT = stage(859, 251);
const STAR_AT = stage(472, 530);
const SUN_R = 26 * WORLD_H / REF_H;
const SUN_Z = 0.6;
const SUN_GLOW_R = 0.86;
const STAR_GLOW_R = 0.56;
const STAR_FLARE_SCALE = 4;
const STAR_DENSITY = 3.4;
const STAR_INTENSITY = 1.35;
const STAR_SIZE = 1.65;
const FLOW_SPEED = 0.55;
const TWINKLE_SPEED = 0.45;
const DUST_DENSITY = 1.2;
const DUST_DRIFT = 0.2;
const DUST_INTENSITY = 1.4;
const DUST_REACH = 0.17;
const DUST_SPREAD = 0.3;
const DUST_TIGHT = 0.03;
const TRAIL_DISPERSION = 0.56;
const MIN_POINT = 2;
const SKY_STARS = 180;
const BLOOM_INTENSITY = 0.4;
const BLOOM_LEVELS = 3;
const LENS_INTENSITY = 0.4;
const LENS_SECONDARY = 0.7;
const FLARE_MAX_RADIUS = 28;
const STREAK_LENGTH = 0.095;
const FLARE_SCALE = 0.55;
const SUN_BLOOM = 0.5 / 0.7;
const HORIZON_ALPHA = 0.249;
const HORIZON_FROM = 0.58;
const INTRO_RATE = 25 / 12;
const INTRO_SPAN = 6.97;
const GOLD_START = 0.6;
const BLUE_START = 1.77;
const REVEAL_SPAN = 2.6;
const BODIES_LIVE = 4.37;
const MEET_DISTANCE = 0.52;
const SPRING_FREE = 225;
const SPRING_HELD = 420;
const SPRING_DAMP = 30;
const SLOW_RETURN = 0.18;
const BEND_K = 80;
const BEND_DAMP = 10;
const PERSPECTIVE = 30;
const GATHER_REACH = 0.36;
const PULSE_SPEED = 0.95;
const PULSE_LIFE = 1.5;
const MAX_PULSES = 4;
const MAX_SPARKS = 220;
const MAX_METEORS = 3;
const MAX_PIXELS = 42e5;
function clamp(x, a, b) {
  return x < a ? a : x > b ? b : x;
}
function num(v, d) {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : d;
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function smoothstep(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * (3 - 2 * t);
}
function smootherstep(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * t * (t * (t * 6 - 15) + 10);
}
function damp(x, y, lambda, dt) {
  return lerp(x, y, 1 - Math.exp(-lambda * dt));
}
function bool(v, d) {
  return typeof v === "boolean" ? v : d;
}
function seeded(seed) {
  let t = seed >>> 0;
  return () => {
    let e = t += 1831565813;
    e = Math.imul(e ^ e >>> 15, 1 | e);
    return (((e ^= e + Math.imul(e ^ e >>> 7, 61 | e)) ^ e >>> 14) >>> 0) / 4294967296;
  };
}
function bunch(e, f) {
  const a = (e % 1 + 1) % 1;
  return a + clamp(f, 0, 0.98) * Math.sin(a * TAU) / TAU;
}
function bellOpen(e) {
  const a = Math.sin(clamp(e, 0, 1) * Math.PI);
  return lerp(a, 1, smoothstep(e, 0.5, 1));
}
function headFade(e) {
  return smoothstep(e, 0, 0.055);
}
function sizeTaper(e, f) {
  return lerp(1, 0.14 + 0.86 * Math.pow(bellOpen(e), 0.68), clamp(f, 0, 1));
}
function fanOut(e, disp, endW) {
  return lerp(1, endW, smoothstep(e, 0.94, 1)) * (1 + 18 * clamp(disp, 0, 1) * Math.pow(1 - clamp(e, 0, 1), 1.35));
}
function srgbToLin(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
const colourCache = /* @__PURE__ */ new Map();
function resolveRgb(el, c) {
  const hit = colourCache.get(c);
  if (hit && !c.includes("var(")) return hit;
  const prev = el.style.color;
  el.style.color = "";
  el.style.color = c;
  const out = getComputedStyle(el).color;
  el.style.color = prev;
  const m = out.match(/[\d.]+/g);
  const rgb = !m || m.length < 3 ? [0, 0, 0] : [+m[0] / 255, +m[1] / 255, +m[2] / 255];
  colourCache.set(c, rgb);
  return rgb;
}
function lin(c) {
  return [srgbToLin(c[0]), srgbToLin(c[1]), srgbToLin(c[2])];
}
function hexRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
const GOLD_PALETTE = ["#FFC77D", "#FFE5BD", "#E8AC62", "#FFF2D9", "#FFFAF0"];
const BLUE_PALETTE = ["#94CCF4", "#D7EDFF", "#639EC4", "#B8E0FA", "#F2FAFF"];
function paletteOf(base, def, defPalette) {
  const d = hexRgb(def);
  if (Math.abs(d[0] - base[0]) + Math.abs(d[1] - base[1]) + Math.abs(d[2] - base[2]) < 1.5 / 255)
    return defPalette.map(hexRgb);
  const toWhite = (t) => [lerp(base[0], 1, t), lerp(base[1], 1, t), lerp(base[2], 1, t)];
  const l = 0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2];
  const deep = [
    clamp((l + (base[0] - l) * 1.25) * 0.84, 0, 1),
    clamp((l + (base[1] - l) * 1.25) * 0.84, 0, 1),
    clamp((l + (base[2] - l) * 1.25) * 0.84, 0, 1)
  ];
  return [base, toWhite(0.52), deep, toWhite(0.76), toWhite(0.92)];
}
function pickIndex(t) {
  return t < 0.36 ? 0 : t < 0.52 ? 1 : t < 0.64 ? 2 : t < 0.74 ? 3 : 4;
}
class ArcCurve {
  constructor(div, dim) {
    this.div = div;
    this.dim = dim;
    __publicField(this, "lens", null);
  }
  lengths() {
    if (this.lens) return this.lens;
    const n = this.div;
    const out = new Float64Array(n + 1);
    const a = [0, 0, 0];
    const b = [0, 0, 0];
    this.point(0, a);
    let sum = 0;
    for (let p = 1; p <= n; p++) {
      this.point(p / n, b);
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = this.dim === 3 ? b[2] - a[2] : 0;
      sum += Math.sqrt(dx * dx + dy * dy + dz * dz);
      out[p] = sum;
      a[0] = b[0];
      a[1] = b[1];
      a[2] = b[2];
    }
    this.lens = out;
    return out;
  }
  length() {
    const l = this.lengths();
    return l[l.length - 1];
  }
  uToT(u) {
    const arc = this.lengths();
    const il = arc.length;
    const target = u * arc[il - 1];
    let low = 0;
    let high = il - 1;
    while (low <= high) {
      const i2 = Math.floor(low + (high - low) / 2);
      const c = arc[i2] - target;
      if (c < 0) low = i2 + 1;
      else if (c > 0) high = i2 - 1;
      else {
        high = i2;
        break;
      }
    }
    const i = high;
    if (arc[i] === target) return i / (il - 1);
    const before = arc[i];
    const seg = arc[i + 1] - before;
    return (i + (target - before) / seg) / (il - 1);
  }
  pointAt(u, out) {
    return this.point(this.uToT(u), out);
  }
  tangentAt(u, out) {
    const t = this.uToT(u);
    const t1 = Math.max(0, t - 1e-4);
    const t2 = Math.min(1, t + 1e-4);
    const a = this.point(t1, [0, 0, 0]);
    const b = this.point(t2, [0, 0, 0]);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    out[0] = dx / l;
    out[1] = dy / l;
    out[2] = dz / l;
    return out;
  }
}
class Bezier extends ArcCurve {
  constructor(p) {
    super(200, 2);
    this.p = p;
  }
  point(t, out) {
    const k = 1 - t;
    const p = this.p;
    const b0 = k * k * k;
    const b1 = 3 * k * k * t;
    const b2 = 3 * k * t * t;
    const b3 = t * t * t;
    out[0] = b0 * p[0] + b1 * p[2] + b2 * p[4] + b3 * p[6];
    out[1] = b0 * p[1] + b1 * p[3] + b2 * p[5] + b3 * p[7];
    out[2] = 0;
    return out;
  }
}
class TwoBezier extends ArcCurve {
  constructor(pts) {
    super(200, 2);
    __publicField(this, "parts");
    __publicField(this, "sums");
    this.parts = [new Bezier(pts.slice(0, 8)), new Bezier(pts.slice(6, 14))];
    const a = this.parts[0].length();
    this.sums = [a, a + this.parts[1].length()];
  }
  point(t, out) {
    const d = t * this.sums[1];
    for (let i = 0; i < 2; i++) {
      if (this.sums[i] >= d) {
        const seg = this.parts[i].length();
        const u = seg === 0 ? 0 : 1 - (this.sums[i] - d) / seg;
        return this.parts[i].pointAt(u, out);
      }
    }
    return this.parts[1].pointAt(1, out);
  }
}
class StreamCurve extends ArcCurve {
  constructor(src, depth, rotationDepth, depthPhase) {
    super(640, 3);
    this.src = src;
    this.depth = depth;
    this.rotationDepth = rotationDepth;
    this.depthPhase = depthPhase;
  }
  point(t, out) {
    const a = clamp(t, 0, 1);
    const r = this.src.pointAt(a, out);
    const o = Math.sin(a * Math.PI);
    const z = Math.sin(a * Math.PI * 1.35 + this.depthPhase) * this.depth * this.rotationDepth * o;
    const x = (r[0] - REF_W / 2) * PXW;
    const y = (REF_H / 2 - r[1]) * PXW;
    out[0] = x;
    out[1] = y;
    out[2] = z;
    return out;
  }
}
function paintStars(sd, pal) {
  const lp = pal.map(lin);
  for (let a = 0; a < sd.n; a++) {
    const c = lp[sd.pick[a]];
    sd.attrs[a * 12 + 3] = c[0];
    sd.attrs[a * 12 + 4] = c[1];
    sd.attrs[a * 12 + 5] = c[2];
  }
}
function flowSign(curve, speed) {
  const a = curve.pointAt(0, [0, 0, 0]);
  const b = curve.pointAt(1, [0, 0, 0]);
  const r = a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
  const o = b[0] * b[0] + b[1] * b[1] + b[2] * b[2] < r;
  return Math.abs(speed) * (!o ? 1 : -1);
}
function buildStars(curve, def, idx, cfg) {
  const u = def.strong ? 220 : 170;
  const c = Math.max(8, Math.round(u * cfg.density));
  const h = c + Math.round(u * def.followup);
  const attrs = new Float32Array(h * 12);
  const op = new Float32Array(h);
  const across = new Float32Array(h);
  const depth = new Float32Array(h);
  const hero = new Uint8Array(h);
  const scale = new Float32Array(h);
  const z = new Float32Array(h);
  const bright = new Float32Array(h);
  const phase = new Float32Array(h);
  const M = seeded(608135816 ^ (idx + 1) * 2654435769);
  const A = seeded(2752067618 ^ (idx + 1) * 698298832);
  const B = [0, 0, 0];
  const R = [0, 0, 0];
  const F = clamp(cfg.bunching, 0, 1);
  const T = clamp(cfg.scatter, 0, 0.45);
  let best = -Infinity;
  let V = 0;
  let flare = { progress: 0.5, across: 0, depth: 0, loop: 0 };
  const pick = new Uint8Array(h);
  for (let a = 0; a < h; a++) {
    const r = M();
    const l = bunch(r, F);
    const w = bellOpen(l);
    curve.pointAt(l, B);
    curve.tangentAt(l, R);
    const cl = Math.hypot(R[0], R[1]) || 1;
    const cx = -R[1] / cl;
    const cy = R[0] / cl;
    const amt = T * (a >= c ? 1.9 : 1) * lerp(0.3, 1, w) * (0.22 + 0.78 * M());
    const v = (M() + M() - 1) * amt;
    const zz = (M() + M() - 1) * amt * 0.65;
    const L = lerp((def.strong ? 0.085 : 0.055) * 0.22, def.strong ? 0.085 : 0.055, w);
    const big = M() < L;
    const G = big && def.followup ? clamp(v, -0.09, 0.09) : v;
    B[0] += cx * G;
    B[1] += cy * G;
    B[2] += zz;
    const j = (big ? 0.85 + 1.25 * M() : 0.12 + 0.68 * Math.pow(M(), 2.4)) * STAR_SIZE;
    const Y = (big ? 2 + 1.5 * M() : 0.56 + 0.78 * M()) * (def.strong ? 1 : 0.82);
    pick[a] = pickIndex(A());
    const o = 0.82 + 0.16 * M();
    const P = M() * TAU;
    const b = 0.65 + 0.7 * M();
    op[a] = r;
    across[a] = G;
    depth[a] = zz;
    scale[a] = j;
    z[a] = B[2];
    bright[a] = Y;
    phase[a] = P;
    const q = a * 12;
    attrs[q] = r;
    attrs[q + 1] = G;
    attrs[q + 2] = Y;
    attrs[q + 6] = zz;
    attrs[q + 7] = 0;
    attrs[q + 8] = o;
    attrs[q + 9] = j;
    attrs[q + 10] = P;
    attrs[q + 11] = b;
    if (a < c && j > best) {
      best = j;
      V = a;
      flare = { progress: r, across: G, depth: zz, loop: P / TAU };
    }
  }
  scale[V] = Math.max(scale[V], (def.strong ? 2.2 : 2.05) * STAR_SIZE);
  bright[V] = Math.max(bright[V], def.strong ? 3.35 : 2.85);
  hero[V] = 1;
  pick[V] = pickIndex(HERO_COLOR_PICK[idx] ?? 0.08);
  attrs[V * 12 + 9] = scale[V];
  attrs[V * 12 + 2] = bright[V];
  attrs[V * 12 + 7] = 1;
  const pathData = new Float32Array(2048);
  const p = [0, 0, 0];
  for (let r = 0; r < 512; r++) {
    curve.pointAt(r / 511, p);
    pathData[r * 4] = p[0];
    pathData[r * 4 + 1] = p[1];
    pathData[r * 4 + 2] = p[2];
    pathData[r * 4 + 3] = 1;
  }
  return { n: h, initial: c, attrs, op, across, depth, hero, scale, z, pick, pathData, flare };
}
function buildDust(curve, def, idx, cfg) {
  const s = Math.round((def.strong ? 150 : 90) * cfg.dust);
  if (s < 1) return null;
  const attrs = new Float32Array(s * 13);
  const px = new Float32Array(s);
  const py = new Float32Array(s);
  const pz = new Float32Array(s);
  const op = new Float32Array(s);
  const scale = new Float32Array(s);
  const tox = new Float32Array(s);
  const toy = new Float32Array(s);
  const m = seeded(2654435769 ^ (idx + 1) * 2246822507);
  const g = [0, 0, 0];
  const v = [0, 0, 0];
  const y = DUST_SPREAD;
  const w = Math.min(DUST_TIGHT, y);
  const P = clamp(cfg.bunching, 0, 1);
  const b = clamp(cfg.taper, 0, 1);
  for (let a = 0; a < s; a++) {
    const r = (a + 0.92 * m()) / s;
    const o = (m() + m() + m()) / 3;
    const i = m() < P ? o : r;
    const n = bellOpen(i);
    const Mf = lerp(1, 0.18 + 0.82 * Math.pow(n, 0.68), b);
    curve.pointAt(i, g);
    curve.tangentAt(i, v);
    const xl = Math.hypot(v[0], v[1]) || 1;
    const xx = -v[1] / xl;
    const xy = v[0] / xl;
    const tight = 0.68 > m();
    const Bw = (tight ? w : y) * Mf;
    const Rr = (m() + m() - 1) * Bw;
    const C = (m() + m() - 1) * Bw * 0.7;
    g[0] += xx * Rr;
    g[1] += xy * Rr;
    g[2] += C;
    const D = a * 13;
    attrs[D] = g[0];
    attrs[D + 1] = g[1];
    attrs[D + 2] = g[2];
    const drift = m();
    attrs[D + 3] = drift;
    attrs[D + 4] = v[0];
    attrs[D + 5] = v[1];
    attrs[D + 6] = v[2];
    attrs[D + 7] = xx * Rr;
    attrs[D + 8] = xy * Rr;
    attrs[D + 9] = C;
    attrs[D + 10] = i;
    const sc = m() * (tight ? 1 : 0.72) * Mf;
    const opa = smoothstep(i, 0, 0.07) * (tight ? 1 : 0.72) * (0.38 + 0.58 * m()) * lerp(1, 0.3 + 0.7 * n, b);
    attrs[D + 11] = opa;
    attrs[D + 12] = sc;
    px[a] = g[0];
    py[a] = g[1];
    pz[a] = g[2];
    op[a] = i;
    scale[a] = sc;
    tox[a] = xx * Rr;
    toy[a] = xy * Rr;
  }
  return { n: s, attrs, px, py, pz, op, scale, tox, toy };
}
function buildSky(aspect, mul, cool, warm) {
  let e = 6281;
  const t = () => (e = Math.imul(e, 1664525) + 1013904223 >>> 0) / 4294967296;
  const s = Math.max(REF_W, REF_H * aspect);
  const l = Math.max(REF_H, REF_W / aspect);
  const u = Math.max(0, Math.min(Math.ceil(1200 * mul), Math.ceil(SKY_STARS * mul * s * l / (REF_W * REF_H))));
  const total = u + 1 + 1920;
  const out = new Float32Array(total * 9);
  let k = 0;
  const put = (p, c, size, b, w) => {
    out[k++] = p[0];
    out[k++] = p[1];
    out[k++] = p[2];
    out[k++] = c[0];
    out[k++] = c[1];
    out[k++] = c[2];
    out[k++] = size;
    out[k++] = b;
    out[k++] = w;
  };
  for (let i = 0; i < u; i++) {
    const x = REF_W / 2 + (t() - 0.5) * s;
    const y = REF_H / 2 + (t() - 0.5) * l;
    const size = 1.6 + 3.4 * t();
    put(stage(x, y, -2), cool, size, 0.35 + 0.65 * t(), 0);
  }
  put(stage(472, 530, 0.5), cool, 28, 3.8, 0);
  const rest = u + 1;
  for (let i = 0; i < 1920; i++) {
    const a = 2 * t() * Math.PI;
    const r = 1.6 + 4.8 * Math.sqrt(-2 * Math.log(1 - t()));
    const p = [r * Math.cos(a), 0.62 * r * Math.sin(a), -2 + t()];
    const warmPick = 0.5 > t();
    const size = 2 + 3 * t();
    put(p, warmPick ? cool : warm, size, 0.4 + 0.6 * t(), warmPick ? 0 : 1);
  }
  return { attrs: out, rest, total };
}
const TRANSFORM = (
  /* glsl */
  `
uniform vec2 uFrame;
uniform float uK;
uniform float uSkyK;
uniform vec2 uOff;
uniform vec2 uRoll;
uniform vec2 uTilt;
uniform float uPersp;
uniform vec4 uPar;
vec3 parallaxRot(vec3 p) {
  p = vec3(p.x * uPar.x + p.z * uPar.y, p.y, -p.x * uPar.y + p.z * uPar.x);
  return vec3(p.x, p.y * uPar.z - p.z * uPar.w, p.y * uPar.w + p.z * uPar.z);
}
vec3 contentPx(vec3 p) {
  p = parallaxRot(p);
  float y = p.y * uTilt.x + p.z * uTilt.y;
  float z = -p.y * uTilt.y + p.z * uTilt.x;
  float s = uPersp / max(uPersp - (z - p.z), 0.05 * uPersp);
  vec2 q = vec2(p.x, y) * (s * uK);
  q = vec2(q.x * uRoll.x + q.y * uRoll.y, -q.x * uRoll.y + q.y * uRoll.x);
  return vec3(uFrame.x * 0.5 + q.x + uOff.x, uFrame.y * 0.5 - q.y + uOff.y, s);
}
vec3 skyPx(vec3 p) {
  p = parallaxRot(p);
  return vec3(uFrame.x * 0.5 + p.x * uSkyK, uFrame.y * 0.5 - p.y * uSkyK, 1.0);
}
vec4 pxToClip(vec2 px) {
  return vec4(px.x / uFrame.x * 2.0 - 1.0, 1.0 - px.y / uFrame.y * 2.0, 0.0, 1.0);
}
`
);
const WHIRL = (
  /* glsl */
  `
uniform float uOrbitAge;
vec2 whirlPosition(vec2 position, float seed, float depth) {
  if (uOrbitAge >= 1.0) return position;
  vec2 scale = vec2(1.0, 0.62);
  vec2 p = position / scale;
  float radius = length(p);
  float lag = 0.10 * seed + 0.05 * depth;
  float t = smoothstep(lag, 0.82 + lag, uOrbitAge);
  float wave = sin(3.14159265 * t);
  float tide = wave * wave;
  // Inner stars move ahead of the outer sky; each completes its turn with
  // zero angular velocity, directly on its ordinary trajectory.
  float current = (1.0 - smoothstep(2.0, 11.0, radius)) * 1.65 + seed * 0.9 - depth * 0.65;
  float angle = 6.2831853 * t + tide * current;
  float c = cos(angle), s = sin(angle);
  float drift = sin(angle + seed * 6.2831853);
  float gatheredRadius = 2.8 + 0.50 * radius + 2.1 * seed + 0.70 * drift;
  vec2 swept = mat2(c, s, -s, c) * (p / max(radius, 0.001));
  return swept * mix(radius, gatheredRadius, tide) * scale;
}
`
);
const STREAM = (
  /* glsl */
  `
uniform vec4 uPulse[4];
uniform float uS;
// A shockwave passing a star lights it up for a moment.
float pulseLight(vec2 px) {
  float l = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 pl = uPulse[i];
    if (pl.w <= 0.0) continue;
    float band = (length(px - pl.xy) - pl.z) / (0.06 * uS);
    l += exp(-band * band) * pl.w;
  }
  return l;
}
uniform vec4 uGuide;
// Cubic Bezier displacement, anchored upstream with a trailing control point.
vec2 streamOffset(float t) {
  return t * t * (t * uGuide.xy + 3.0 * (1.0 - t) * uGuide.zw);
}
uniform float uTrailDispersion;
uniform float uEndWidth;
uniform float uMinPointSize;
float trailSpreadScale(float progress) {
  float taper = mix(1.0, uEndWidth, smoothstep(0.94, 1.0, progress));
  return taper * (1.0 + clamp(uTrailDispersion, 0.0, 1.0) * 18.0 * pow(1.0 - clamp(progress, 0.0, 1.0), 1.35));
}
`
);
const POINT_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in float vBrightness;
in vec3 vColor;
in float vOpacity;
in float vRayStrength;
out vec4 fragColor;
void main() {
  vec2 point = (gl_PointCoord - vec2(0.5)) * 2.0;
  float distanceToCenter = length(point);
  float disc = 1.0 - smoothstep(0.08, 1.0, distanceToCenter);
  float core = pow(disc, 2.2);
  float horizontalRay = exp(-abs(point.y) * 28.0) * (1.0 - smoothstep(0.18, 1.0, abs(point.x)));
  float verticalRay = exp(-abs(point.x) * 28.0) * (1.0 - smoothstep(0.18, 1.0, abs(point.y)));
  float rays = max(horizontalRay, verticalRay) * 0.28 * vRayStrength;
  float alpha = max(core, rays) * vOpacity;
  if (alpha <= 0.001) discard;
  float whiteCore = core * smoothstep(0.9, 2.8, vBrightness) * 0.82;
  float colorEnergy = 1.0 - min(vColor.r, min(vColor.g, vColor.b));
  vec3 emission = mix(vColor, vec3(1.0), whiteCore) * vBrightness * (1.0 + colorEnergy * 0.42);
  fragColor = vec4(emission, alpha);
}
`
);
const STAR_VS = (
  /* glsl */
  `#version 300 es
precision highp float;
${TRANSFORM}
${WHIRL}
${STREAM}
layout(location = 0) in float orbitProgress;
layout(location = 1) in float starAcrossOffset;
layout(location = 2) in float starBrightness;
layout(location = 3) in vec3 starColor;
layout(location = 4) in float starDepthOffset;
layout(location = 5) in float starHero;
layout(location = 6) in float starOpacity;
layout(location = 7) in float starScale;
layout(location = 8) in float twinklePhase;
layout(location = 9) in float twinkleRate;
layout(location = 10) in vec2 hoverOffset;
uniform float uIntensity;
uniform float uDensityFalloff;
uniform float uPathOffset;
uniform float uFreeFlow;
uniform float uPathSpeed;
uniform float uPixelRatio;
uniform float uSizeFalloff;
uniform float uSizeMul;
uniform float uInitialCount;
uniform float uFollowupReveal;
uniform float uFadeProgress;
uniform float uTime;
uniform float uTwinkleSpeed;
uniform float uCrossFlares;
uniform highp sampler2D uPathTexture;
out float vBrightness;
out vec3 vColor;
out float vOpacity;
out float vRayStrength;
const float PI = 3.14159265359;
const float TAU = 6.28318530718;
vec3 samplePath(float progress) {
  float sp = clamp(progress, 0.0, 1.0) * 511.0;
  float lo = floor(sp);
  float hi = min(lo + 1.0, 511.0);
  vec3 a = texelFetch(uPathTexture, ivec2(int(lo), 0), 0).xyz;
  vec3 b = texelFetch(uPathTexture, ivec2(int(hi), 0), 0).xyz;
  return mix(a, b, sp - lo);
}
void main() {
  // Nearer, brighter stars cruise faster; the stream's tracked glint keeps its path.
  float layer = clamp(starScale * 0.34 + starDepthOffset * 0.8, 0.0, 1.0);
  float mobility = uFreeFlow * (1.0 - starHero);
  float cruise = mix(1.0, 0.42 + 1.65 * layer, mobility);
  float pathPhase = fract(orbitProgress + uPathOffset * cruise);
  float progress = pathPhase + uDensityFalloff * sin(pathPhase * TAU) / TAU;
  float middleWeight = sin(clamp(progress, 0.0, 1.0) * PI);
  middleWeight = mix(middleWeight, 1.0, smoothstep(0.5, 1.0, progress));
  float sizeEnvelope = mix(1.0, 0.14 + 0.86 * pow(max(middleWeight, 0.0), 0.68), uSizeFalloff);
  float endpointVisibility = smoothstep(0.0, 0.055, progress);
  vec3 pathPosition = samplePath(progress);
  pathPosition.xy += streamOffset(progress);
  // Broad, slow currents share a rhythm; each star has its own depth and phase.
  float belly = sin(progress * PI);
  float strain = min(length(uGuide.xy - uGuide.zw), 4.0);
  float drift = mobility * (0.18 + layer * 0.38 + strain * 0.35) * belly;
  float wave = uTime * (0.28 + layer * 0.31) + twinklePhase;
  pathPosition.xy += drift * vec2(sin(wave + pathPosition.y), cos(wave * 0.73 + pathPosition.x * 0.6));
  pathPosition.z += drift * sin(wave * 0.57);
  vec3 before = samplePath(max(progress - 1.0 / 511.0, 0.0));
  vec3 after = samplePath(min(progress + 1.0 / 511.0, 1.0));
  vec3 tangent = normalize(after - before);
  vec3 across = normalize(vec3(-tangent.y, tangent.x, 0.0));
  float spread = trailSpreadScale(progress);
  vec3 p = pathPosition + across * starAcrossOffset * spread + vec3(0.0, 0.0, starDepthOffset * spread);
  float twinkle = 0.86 + 0.14 * sin(twinklePhase + uTime * uTwinkleSpeed * twinkleRate);
  vBrightness = uIntensity * starBrightness * twinkle;
  vColor = starColor;
  float distanceFromSource = uPathSpeed > 0.0 ? orbitProgress : 1.0 - orbitProgress;
  float ph = fract(twinklePhase / TAU);
  float fadeStart = 0.54 * distanceFromSource + 0.2 * ph;
  float followupOpacity = float(gl_VertexID) < uInitialCount ? 1.0
    : smoothstep(0.2 * ph, 0.8 + 0.2 * ph, uFollowupReveal);
  vOpacity = followupOpacity * starOpacity * smoothstep(fadeStart, fadeStart + 0.26, uFadeProgress)
    * endpointVisibility * (0.92 + twinkle * 0.08);
  vRayStrength = uCrossFlares * smoothstep(1.45, 2.8, starBrightness);
  float size = uPixelRatio * (0.35 + starScale * uSizeMul * sizeEnvelope * endpointVisibility * 3.8)
    * (0.97 + twinkle * 0.03);
  p.xy = whirlPosition(p.xy, fract(twinklePhase), 1.0 - layer);
  vec3 px = contentPx(p);
  size *= px.z;
  vBrightness *= 1.0 + 1.5 * pulseLight(px.xy + hoverOffset);
  // Keep a stable sampling footprint: fade, rather than drop, sub-pixel stars.
  vOpacity *= min(1.0, size / max(uMinPointSize, 0.001));
  gl_PointSize = max(size, uMinPointSize);
  gl_Position = pxToClip(px.xy + hoverOffset);
}
`
);
const DUST_VS = (
  /* glsl */
  `#version 300 es
precision highp float;
${TRANSFORM}
${WHIRL}
${STREAM}
layout(location = 0) in vec3 position;
layout(location = 1) in float driftPhase;
layout(location = 2) in vec3 driftTangent;
layout(location = 3) in vec3 trailOffset;
layout(location = 4) in float orbitProgress;
layout(location = 5) in float particleOpacity;
layout(location = 6) in float particleScale;
layout(location = 7) in vec2 hoverOffset;
uniform float uDirection;
uniform float uDriftDistance;
uniform float uFadeProgress;
uniform float uDriftSpeed;
uniform float uHeadProgress;
uniform float uIntensity;
uniform float uLightReach;
uniform float uPixelRatio;
uniform float uSizeMul;
uniform float uStarBrightness;
uniform float uTrailLength;
uniform float uTime;
out float vBrightness;
out float vOpacity;
void main() {
  float distanceToStar = abs(orbitProgress - uHeadProgress);
  float illumination = 1.0 - smoothstep(uLightReach * 0.08, uLightReach, distanceToStar);
  illumination *= illumination;
  float distanceBehind = uDirection > 0.0 ? uHeadProgress - orbitProgress : orbitProgress - uHeadProgress;
  if (distanceBehind < 0.0) distanceBehind += 1.0;
  float trailIllumination = 1.0 - smoothstep(0.0, max(uTrailLength, 0.0001), distanceBehind);
  trailIllumination *= trailIllumination;
  illumination = max(illumination, trailIllumination * 0.68);
  vBrightness = uIntensity * (0.16 + illumination * uStarBrightness * 3.6);
  vOpacity = particleOpacity * (0.22 + illumination * 0.78);
  float distanceFromSource = uDirection > 0.0 ? orbitProgress : 1.0 - orbitProgress;
  float fadeStart = 0.54 * distanceFromSource + 0.2 * fract(driftPhase);
  vOpacity *= smoothstep(fadeStart, fadeStart + 0.26, uFadeProgress);
  float driftActive = step(0.0001, uDriftSpeed);
  float driftCycle = fract(driftPhase + uTime * uDriftSpeed);
  float driftFade = smoothstep(0.0, 0.1, driftCycle) * (1.0 - smoothstep(0.9, 1.0, driftCycle));
  vOpacity *= mix(1.0, driftFade, driftActive);
  vec3 basePosition = position + trailOffset * (trailSpreadScale(orbitProgress) - 1.0)
    + driftTangent * (driftCycle - 0.5) * uDriftDistance * uDirection * driftActive;
  basePosition.xy += streamOffset(orbitProgress);
  float strain = min(length(uGuide.xy - uGuide.zw), 4.0);
  basePosition.xy += trailOffset.xy * strain * sin(orbitProgress * 3.14159265);
  float size = uPixelRatio * (1.0 + particleScale * uSizeMul * 1.35 + illumination * 1.25);
  basePosition.xy = whirlPosition(basePosition.xy, fract(driftPhase), 0.85);
  vec3 px = contentPx(basePosition);
  size *= px.z;
  vBrightness *= 1.0 + 2.0 * pulseLight(px.xy + hoverOffset);
  vOpacity *= min(1.0, size / max(uMinPointSize, 0.001));
  gl_PointSize = max(size, uMinPointSize);
  gl_Position = pxToClip(px.xy + hoverOffset);
}
`
);
const DUST_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in float vBrightness;
in float vOpacity;
out vec4 fragColor;
void main() {
  float distanceToCenter = length(gl_PointCoord - vec2(0.5)) * 2.0;
  float disc = 1.0 - smoothstep(0.22, 1.0, distanceToCenter);
  float alpha = pow(disc, 1.5) * vOpacity;
  if (alpha <= 0.001) discard;
  fragColor = vec4(vec3(vBrightness), alpha);
}
`
);
const SKY_VS = (
  /* glsl */
  `#version 300 es
precision highp float;
${TRANSFORM}
${WHIRL}
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 color;
layout(location = 2) in float starSize;
layout(location = 3) in float brightness;
layout(location = 4) in float warm;
uniform float uRestCount;
uniform vec2 uGoldTail[4];
uniform vec2 uBlueTail[4];
uniform float uGlint;
uniform vec2 uBlueTip;
uniform float uSpread;
uniform vec3 uHover;
uniform float uS;
uniform float uScale;
uniform float uContentScale;
uniform float uMaxFlareSize;
uniform float uSizeMul;
uniform float uTwinkle;
uniform float uTime;
uniform vec4 uPulse[4];
uniform vec4 uGather;
out float vBrightness;
out vec3 vColor;
out float vOpacity;
out float vRayStrength;
vec2 tailPosition(float t, bool gold) {
  vec2 a = gold ? uGoldTail[0] : uBlueTail[0];
  vec2 b = gold ? uGoldTail[1] : uBlueTail[1];
  vec2 c = gold ? uGoldTail[2] : uBlueTail[2];
  vec2 d = gold ? uGoldTail[3] : uBlueTail[3];
  float k = 1.0 - t;
  return k * k * k * a + 3.0 * k * t * (k * b + t * c) + t * t * t * d;
}
void main() {
  vBrightness = brightness * mix(1.0, uGlint, step(20.0, starSize));
  vColor = color;
  vOpacity = 0.8;
  vRayStrength = step(20.0, starSize);
  bool rest = float(gl_VertexID) < uRestCount;
  vec3 skyPosition = position;
  if (vRayStrength > 0.5) skyPosition.xy += uBlueTip;
  if (vRayStrength < 0.5) skyPosition.xy *= 1.0 + uSpread * (0.05 + brightness * 0.08);
  float glow = 0.0;
  if (vRayStrength < 0.5 && uOrbitAge < 1.0) {
    float seed = fract(brightness * 23.7);
    vec2 whirl = whirlPosition(skyPosition.xy, seed, 1.0 - brightness);
    // Keep the ambient sky steady while the stream particles circle the centre.
    skyPosition.xy = mix(skyPosition.xy, whirl, rest ? 0.10 : 1.0);
    if (!rest) {
      float delay = 0.23 * fract(position.z * 37.2);
      float age = max(0.0, uOrbitAge - delay);
      // Stagger the return, leaving time to coast along the tail before fading.
      float returnDelay = fract(position.z * 13.7);
      float settle = smoothstep(0.49 + 0.13 * returnDelay, 0.90 + 0.10 * returnDelay, uOrbitAge);
      float travel = smoothstep(0.0, 0.27, age) * (1.0 - settle);
      float inWhirl = smoothstep(0.08, 0.35, age) * (1.0 - smoothstep(0.0, 0.86, settle));
      float tailT = 0.14 + seed * 0.20 + travel * 0.52;
      bool gold = warm > 0.5;
      vec2 tail = tailPosition(tailT, gold);
      vec2 tangent = normalize(tailPosition(tailT + 0.01, gold) - tail);
      tail += vec2(-tangent.y, tangent.x) * (returnDelay - 0.5) * 0.9 * settle;
      skyPosition.xy = mix(tail, skyPosition.xy, inWhirl);
      vOpacity *= smoothstep(0.0, 0.045, age) * (1.0 - smoothstep(0.46, 1.0, settle));
    }
    glow = smoothstep(0.02, 0.27, uOrbitAge) * (1.0 - smoothstep(0.55, 0.98, uOrbitAge));
    vBrightness *= 1.0 + glow * 1.9;
  }
  if (!rest) {
    float radius = length(skyPosition.xy / vec2(1.0, 0.62));
    vOpacity *= smoothstep(0.02, 0.27, uOrbitAge) * (1.0 - smoothstep(7.0, 17.0, radius));
  }
  bool ambient = rest && vRayStrength < 0.5;
  if (ambient) {
    float h = fract(sin(float(gl_VertexID) * 12.9898 + 4.1) * 43758.5453);
    float h2 = fract(h * 7.13 + 0.37);
    vBrightness *= max(0.0, 1.0 + uTwinkle * (0.4 + 0.6 * h2) * sin(uTime * (0.7 + 2.1 * h) + h2 * 6.2831853));
  }
  // Dim stars sit deeper: it only shows when the scene leans (Parallax).
  vec3 px = ambient ? skyPx(vec3(skyPosition.xy, -2.0 - 2.5 * (1.0 - brightness))) : contentPx(skyPosition);
  if (vRayStrength < 0.5) {
    vec2 away = px.xy - uHover.xy;
    float distanceToPointer = length(away);
    float influence = 1.0 - smoothstep(0.0, 0.15 * uS, distanceToPointer);
    px.xy += away / max(distanceToPointer, 0.0225 * uS) * influence * uHover.z * 0.0225 * uS;
    if (ambient && uGather.z > 0.0) {
      vec2 rel = px.xy - uGather.xy;
      float w = 1.0 - clamp(length(rel) / uGather.w, 0.0, 1.0);
      w *= w;
      float pull = 0.62 * uGather.z * w;
      float ang = 1.1 * uGather.z * w;
      rel *= 1.0 - pull;
      float ca = cos(ang), sa = sin(ang);
      px.xy = uGather.xy + vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);
      vBrightness *= 1.0 + 1.4 * uGather.z * w;
    }
    for (int i = 0; i < 4; i++) {
      vec4 pl = uPulse[i];
      if (pl.w <= 0.0) continue;
      vec2 dv = px.xy - pl.xy;
      float dp = length(dv);
      float band = (dp - pl.z) / (0.07 * uS);
      float wave = exp(-band * band) * pl.w;
      px.xy += dv / max(dp, 1.0) * wave * 0.045 * uS;
      vBrightness *= 1.0 + 1.6 * wave;
    }
  }
  if (vRayStrength > 0.5) {
    gl_PointSize = min(max(1.0, starSize * uScale) , uMaxFlareSize) * uContentScale * px.z;
  } else {
    float sizeMul = ambient ? uSizeMul : uSizeMul * uContentScale * px.z;
    gl_PointSize = max(1.0, starSize * uScale * (1.0 + 0.55 * glow) * sizeMul);
  }
  gl_Position = pxToClip(px.xy);
}
`
);
const SPARK_VS = (
  /* glsl */
  `#version 300 es
precision highp float;
layout(location = 0) in vec2 pos;
layout(location = 1) in float size;
layout(location = 2) in float bright;
layout(location = 3) in vec3 col;
layout(location = 4) in float alpha;
uniform vec2 uFrame;
uniform float uPr;
out float vBrightness;
out vec3 vColor;
out float vOpacity;
out float vRayStrength;
void main() {
  vBrightness = bright;
  vColor = col;
  vOpacity = alpha;
  vRayStrength = smoothstep(1.45, 2.8, bright);
  float s = size * uPr;
  vOpacity *= min(1.0, s / (2.0 * uPr));
  gl_PointSize = max(s, 2.0 * uPr);
  gl_Position = vec4(pos.x / uFrame.x * 2.0 - 1.0, 1.0 - pos.y / uFrame.y * 2.0, 0.0, 1.0);
}
`
);
const QUAD_VS = (
  /* glsl */
  `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner;
uniform vec2 uFrame;
uniform vec2 uCenter;
uniform vec2 uAxisX;
uniform vec2 uAxisY;
uniform vec2 uUv;
uniform vec2 uUvOff;
out vec2 vPoint;
void main() {
  vPoint = corner * uUv + uUvOff;
  vec2 px = uCenter + corner.x * uAxisX + corner.y * uAxisY;
  gl_Position = vec4(px.x / uFrame.x * 2.0 - 1.0, 1.0 - px.y / uFrame.y * 2.0, 0.0, 1.0);
}
`
);
const SUN_RIM = (
  /* glsl */
  `
vec3 sunRim(vec3 color, float radius, float bloomScale) {
  float edge = radius - 1.0;
  float rim = exp(-pow(edge / 0.045, 2.0)) + exp(-pow(edge / 0.11, 2.0)) * 0.22;
  vec3 warmGold = vec3(color.r, max(color.g, color.r * 0.7), color.b);
  return mix(warmGold, vec3(1.0), 0.12) * rim * 1.25 * bloomScale;
}
`
);
const SUN_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in vec2 vPoint;
uniform float uRevealBrightness;
uniform float uWhiteHeat;
uniform vec3 uColor;
uniform float uBloomScale;
uniform vec3 uSurfaceDrift;
uniform float uRadiusPx;
out vec4 fragColor;
${SUN_RIM}
float solarHash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float solarNoise(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(solarHash(cell), solarHash(cell + vec3(1, 0, 0)), f.x),
        mix(solarHash(cell + vec3(0, 1, 0)), solarHash(cell + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(solarHash(cell + vec3(0, 0, 1)), solarHash(cell + vec3(1, 0, 1)), f.x),
        mix(solarHash(cell + vec3(0, 1, 1)), solarHash(cell + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
void main() {
  float r = length(vPoint);
  float cover = clamp((1.0 - r) * uRadiusPx + 0.5, 0.0, 1.0);
  vec2 pp = vPoint / max(r, 1.0);
  vec3 normal = vec3(pp, sqrt(max(1.0 - dot(pp, pp), 0.0)));
  float facing = max(normal.z, 0.0);
  vec3 surface = normal;
  // Visible convection at hero scale, with continuous rather than random motion.
  vec3 drift = uSurfaceDrift;
  float broad = solarNoise(surface * 5.0 + vec3(7.1, 2.8, 4.3) + drift);
  vec3 warped = surface * 15.0 + broad * 2.2 + drift.yzx * 2.0;
  float cells = solarNoise(warped);
  // Fade the finest detail when it becomes smaller than a screen pixel.
  float detailVisibility = 1.0 - smoothstep(0.5, 1.5, length(fwidth(surface * 42.0)));
  float grain = mix(0.5, solarNoise(surface * 42.0 + drift.zxy * 4.0), detailVisibility);
  float heat = smoothstep(0.15, 0.85, broad * 0.45 + cells * 0.4 + grain * 0.15);
  // At full-disc scale, granulation contributes only subtle contrast.
  heat = mix(0.5, heat, 0.18);
  float colorEnergy = 1.0 - min(uColor.r, min(uColor.g, uColor.b));
  // Temperature maps to orange, gold, then yellow, without adding white; blue
  // stays low so the bloom cannot bleach the hot patches.
  vec3 deepOrange = uColor * vec3(1.0, mix(1.0, 0.62, colorEnergy), 1.0);
  vec3 gold = vec3(uColor.r, max(uColor.g, uColor.r * 0.48), uColor.b);
  vec3 hotYellow = vec3(uColor.r, max(uColor.g, uColor.r * 0.92), uColor.b);
  vec3 surfaceColor = mix(deepOrange, gold, smoothstep(0.12, 0.58, heat));
  surfaceColor = mix(surfaceColor, hotYellow, smoothstep(0.5, 0.88, heat));
  float roundness = mix(0.5, 1.0, sqrt(facing)) * (0.9 + 0.1 * dot(normal, normalize(vec3(-0.4, 0.5, 1.0))));
  vec3 emission = surfaceColor * mix(1.1, 2.2, heat) * roundness * (1.0 + colorEnergy * 0.15);
  // Feather the outer limb into the halo's colour.
  vec3 limbGlow = uColor * (0.28 + 0.055) * 4.0 * uBloomScale;
  emission = mix(limbGlow, emission, smoothstep(0.0, 0.4, facing));
  emission += sunRim(uColor, sqrt(max(1.0 - facing * facing, 0.0)), uBloomScale);
  vec3 whiteHot = vec3(2.2) * mix(0.65, 1.0, sqrt(facing)) + sunRim(vec3(1.0), sqrt(max(1.0 - facing * facing, 0.0)), uBloomScale);
  emission = mix(emission, whiteHot, uWhiteHeat);
  emission *= mix(0.78, 1.0, smoothstep(0.0, 0.75, facing));
  if (cover <= 0.0) discard;
  fragColor = vec4(emission * uRevealBrightness, cover);
}
`
);
const CORONA_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in vec2 vPoint;
uniform float uRevealBrightness;
uniform float uWhiteHeat;
uniform vec3 uColor;
uniform float uBloomScale;
out vec4 fragColor;
${SUN_RIM}
void main() {
  float radius = length(vPoint);
  float outside = max(radius - 1.0, 0.0);
  // A tight rim plus a much fainter, long tail; no visible halo boundary.
  float halo = exp(-outside * 4.8) * 0.28 + exp(-outside * 1.15) * 0.055;
  halo *= 1.0 - smoothstep(4.5, 7.0, radius);
  vec3 glowColor = mix(uColor, vec3(1.0), uWhiteHeat);
  vec3 light = glowColor * halo * 4.0 * uBloomScale + sunRim(glowColor, radius, uBloomScale);
  fragColor = vec4(light * uRevealBrightness, 1.0);
}
`
);
const GLOW_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in vec2 vPoint;
uniform vec3 uBodyHover;
uniform vec3 uTint;
uniform float uStar;
out vec4 fragColor;
void main() {
  float light;
  if (uStar > 0.5) {
    vec2 p = abs(vPoint);
    float along = max(p.x, p.y);
    float across = min(p.x, p.y);
    float taper = 1.0 - smoothstep(0.0, 0.94, along);
    float width = max(0.012 + 0.05 * taper, fwidth(across) * 0.65);
    float ray = exp(-across / width) * taper;
    vec2 direction = vPoint / max(length(vPoint), 0.001);
    float facing = clamp(dot(direction, uBodyHover.xy) * 1.6, -1.0, 1.0);
    light = ray * (0.40 + 0.23 * facing);
  } else {
    vec2 offset = vPoint - uBodyHover.xy * 0.55;
    light = 0.28 * exp(-7.0 * dot(offset, offset)) * (1.0 - smoothstep(0.7, 1.0, length(vPoint)));
  }
  fragColor = vec4(uTint, light * uBodyHover.z);
}
`
);
const METEOR_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in vec2 vPoint;
uniform vec3 uColor;
uniform vec4 uStreak; // length px, core half-width px, head radius px, brightness
out vec4 fragColor;
void main() {
  // vPoint: x along the streak in px (0 at the head, negative toward the tail), y across.
  float along = vPoint.x;
  float t = clamp(-along / uStreak.x, 0.0, 1.0);
  float w = max(uStreak.y * (1.0 - 0.65 * t), 0.35);
  float body = exp(-(vPoint.y * vPoint.y) / (w * w)) * pow(1.0 - t, 1.7) * (1.0 - smoothstep(-0.5, 1.5, along));
  float head = exp(-(along * along + vPoint.y * vPoint.y) / (uStreak.z * uStreak.z));
  fragColor = vec4(uColor * (body * 1.2 + head * 2.4) * uStreak.w, 1.0);
}
`
);
const FULL_VS = (
  /* glsl */
  `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner;
out vec2 vUv;
void main() {
  vUv = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}
`
);
const LUM_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
uniform sampler2D uInput;
uniform float uThreshold;
uniform float uSmoothing;
in vec2 vUv;
out vec4 fragColor;
void main() {
  vec4 texel = texture(uInput, vUv);
  float l = dot(texel.rgb, vec3(0.2126729, 0.7151522, 0.0721750));
  fragColor = texel * smoothstep(uThreshold, uThreshold + uSmoothing, l);
}
`
);
const DOWN_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
uniform sampler2D uInput;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 fragColor;
float inside(vec2 uv) {
  return float(uv.s >= 0.0 && uv.s <= 1.0 && uv.t >= 0.0 && uv.t <= 1.0);
}
vec4 tap(vec2 o) {
  vec2 uv = vUv + uTexel * o;
  return inside(uv) * texture(uInput, uv);
}
void main() {
  vec4 c = 0.125 * (tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0)) + tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)));
  c += 0.0555555 * (tap(vec2(-2.0, 2.0)) + tap(vec2(0.0, 2.0)) + tap(vec2(2.0, 2.0)) + tap(vec2(-2.0, 0.0))
    + tap(vec2(2.0, 0.0)) + tap(vec2(-2.0, -2.0)) + tap(vec2(0.0, -2.0)) + tap(vec2(2.0, -2.0)));
  c += 0.0555555 * texture(uInput, vUv);
  fragColor = c;
}
`
);
const UP_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
uniform sampler2D uInput;
uniform sampler2D uSupport;
uniform vec2 uTexel;
uniform float uRadius;
in vec2 vUv;
out vec4 fragColor;
void main() {
  vec2 t = uTexel;
  vec4 c = texture(uInput, vUv + t * vec2(-1.0, 1.0)) * 0.0625;
  c += texture(uInput, vUv + t * vec2(0.0, 1.0)) * 0.125;
  c += texture(uInput, vUv + t * vec2(1.0, 1.0)) * 0.0625;
  c += texture(uInput, vUv + t * vec2(-1.0, 0.0)) * 0.125;
  c += texture(uInput, vUv) * 0.25;
  c += texture(uInput, vUv + t * vec2(1.0, 0.0)) * 0.125;
  c += texture(uInput, vUv + t * vec2(-1.0, -1.0)) * 0.0625;
  c += texture(uInput, vUv + t * vec2(0.0, -1.0)) * 0.125;
  c += texture(uInput, vUv + t * vec2(1.0, -1.0)) * 0.0625;
  fragColor = mix(texture(uSupport, vUv), c, uRadius);
}
`
);
const FLARE_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
in vec2 vPoint;
uniform sampler2D uBloom;
uniform float uBloomI;
uniform vec2 uBuf;
uniform float uStreakLength;
uniform vec3 uTint;
// source scale, visibility \xD7 lens intensity, one device pixel in flare units, diagonal reach
uniform vec4 uInfo;
uniform float uOsc;
out vec4 fragColor;

// A small white diamond joins four needle-like rays, with a shorter, softer
// diagonal cross behind them. 'px' is one device pixel in the flare's units.
vec3 starburstFlare(vec2 point, vec3 tint, float sourceScale, float oscillation, float px) {
  float rayLength = max(uStreakLength, 0.001);
  float mainStar = smoothstep(1.0, 2.0, sourceScale);
  oscillation *= 1.0 + 1.4 * mainStar;
  rayLength *= 1.0 + 0.18 * mainStar;
  vec2 p = abs(point);
  float radius = length(point);
  float diamond = pow(max(1.0 - (p.x + p.y) / 0.008, 0.0), 1.6);
  float core = exp(-dot(point, point) / 0.000012);
  float horizontalWidth = max(0.00055 + 0.0014 * exp(-p.x * 200.0), px * 0.65);
  float verticalWidth = max(0.00055 + 0.0014 * exp(-p.y * 200.0), px * 0.65);
  float horizontalLength = rayLength * (1.0 + oscillation);
  float verticalLength = rayLength * (1.0 - oscillation);
  float horizontal = exp(-p.y / horizontalWidth) * exp(-p.x / (horizontalLength * 0.28))
    * (1.0 - smoothstep(horizontalLength * 0.45, horizontalLength, p.x));
  float vertical = exp(-p.x / verticalWidth) * exp(-p.y / (verticalLength * 0.28))
    * (1.0 - smoothstep(verticalLength * 0.45, verticalLength, p.y));
  vec2 diagonalPoint = vec2(point.x + point.y, point.y - point.x) * 0.70710678;
  vec2 diagonal = abs(diagonalPoint);
  vec2 diagonalWidth = max(vec2(0.0025) + 0.002 * exp(-diagonal * 180.0), vec2(px * 1.4142 * 1.1));
  vec2 diagonalLength = rayLength * (1.0 + 0.25 * mainStar) * vec2(1.0 + oscillation, 1.0 - oscillation);
  vec2 diagonalRays = exp(-pow(diagonal.yx / diagonalWidth, vec2(2.0)))
    * exp(-diagonal / (diagonalLength * 0.18))
    * (1.0 - smoothstep(diagonalLength * 0.25, diagonalLength * 0.68, diagonal));
  float fineRays = 0.0;
  if (mainStar > 0.0) {
    // Fold the eight octants onto the ray halfway between each pair of spikes.
    vec2 octant = vec2(max(p.x, p.y), min(p.x, p.y));
    float across = dot(octant, vec2(-0.38268343, 0.92387953));
    float width = max(0.0012, px * 0.65);
    float reach = rayLength * (1.0 + oscillation);
    fineRays = exp(-across * across / (width * width)) * exp(-radius / (reach * 0.15))
      * (1.0 - smoothstep(reach * 0.24, reach * 0.48, radius)) * mainStar;
  }
  float glow = exp(-radius * 135.0) * 0.65 + exp(-radius * 55.0) * 0.035;
  vec3 rayColor = mix(tint, vec3(1.0), 0.36);
  return vec3(diamond * 7.0 + core * 5.0)
    + rayColor * (horizontal + vertical) * 3.8
    + tint * (diagonalRays.x + diagonalRays.y) * (0.42 + 0.10 * mainStar)
    + tint * fineRays * 0.32
    + tint * glow;
}

void main() {
  vec2 point = vPoint;
  // Only the core and the thin arms carry light: between the arms the
  // glint adds under a thousandth of its brightness, so skip those pixels.
  vec2 a = abs(point);
  vec2 g = abs(vec2(point.x + point.y, point.y - point.x)) * 0.70710678;
  float band = max(0.02, 12.0 * uInfo.z);
  bool lit = dot(point, point) < 0.0049
    || min(a.x, a.y) < band
    || (min(g.x, g.y) < band && max(g.x, g.y) < uInfo.w);
  if (!lit) discard;
  vec3 f = starburstFlare(point, uTint, uInfo.x, uOsc, uInfo.z) * uInfo.y;
  // The glints belong after the bloom is screened over the scene. Drawn
  // into the scene instead, the screen would damp them by (1 - bloom):
  // divide that back out so the composite lands where it should.
  vec3 y = texture(uBloom, gl_FragCoord.xy / uBuf).rgb * uBloomI;
  fragColor = vec4(f / max(vec3(1.0) - y, vec3(0.1)), 1.0);
}
`
);
const COMP_FS = (
  /* glsl */
  `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uBloomI;
uniform vec2 uBuf;
uniform float uPr;
uniform float uS;
uniform float uFrameH;
uniform vec4 uRing[4];
uniform vec4 uRingCol[4];
uniform int uRingN;
uniform float uExposure;
uniform vec3 uBg;
uniform vec3 uHorizon;
uniform float uHorizonA;
in vec2 vUv;
out vec4 fragColor;

vec3 RRTAndODTFit(vec3 v) {
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return a / b;
}
vec3 acesFilmic(vec3 color) {
  const mat3 ACESInputMat = mat3(
    vec3(0.59719, 0.07600, 0.02840),
    vec3(0.35458, 0.90834, 0.13383),
    vec3(0.04823, 0.01566, 0.83777));
  const mat3 ACESOutputMat = mat3(
    vec3(1.60475, -0.10208, -0.00327),
    vec3(-0.53108, 1.10813, -0.07276),
    vec3(-0.07367, -0.00605, 1.07602));
  color *= 1.0 / 0.6;
  color = ACESInputMat * color;
  color = RRTAndODTFit(color);
  color = ACESOutputMat * color;
  return clamp(color, 0.0, 1.0);
}
vec3 toSrgb(vec3 c) {
  return mix(c * 12.92, pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), step(vec3(0.0031308), c));
}

void main() {
  vec3 x = texture(uScene, vUv).rgb;
  vec3 y = texture(uBloom, vUv).rgb * uBloomI;
  // Bloom is screened over the scene.
  x = x + y - min(x * y, vec3(1.0));
  vec2 frag = vec2(gl_FragCoord.x, uBuf.y - gl_FragCoord.y) / uPr;
  // Shockwaves: a soft front of the body's colour with a faint band trailing
  // it, unevenly lit round its circumference. The stars it sweeps through
  // carry most of the effect.
  for (int i = 0; i < 4; i++) {
    if (i >= uRingN) break;
    vec4 r = uRing[i];
    vec2 dv = frag - r.xy;
    float dd = (length(dv) - r.z) / uS;
    if (dd > 0.03 || dd < -0.06) continue;
    float seed = uRingCol[i].a;
    float ang = atan(dv.y, dv.x);
    float lit = 0.8 + 0.2 * sin(3.0 * ang + seed) * sin(5.0 * ang - 1.7 * seed + 0.5);
    float front = exp(-dd * dd / 0.00018);
    float wake = dd < 0.0 ? exp(dd / 0.015) * 0.12 : 0.0;
    vec3 col = uRingCol[i].rgb;
    x += (mix(col, vec3(1.0), 0.35) * front + col * wake) * r.w * lit;
  }
  vec3 c = toSrgb(acesFilmic(x * uExposure));
  c = uBg + c - uBg * c;
  float h = clamp((frag.y / uFrameH - ${HORIZON_FROM.toFixed(2)}) / ${(1 - HORIZON_FROM).toFixed(2)}, 0.0, 1.0);
  c = mix(c, uHorizon, h * uHorizonA);
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  fragColor = vec4(c + (n - 0.5) / 255.0, 1.0);
}
`
);
const COMPLETION_STATUS_KHR = 37297;
const PROGRAMS = {
  star: [STAR_VS, POINT_FS],
  dust: [DUST_VS, DUST_FS],
  sky: [SKY_VS, POINT_FS],
  spark: [SPARK_VS, POINT_FS],
  sun: [QUAD_VS, SUN_FS],
  corona: [QUAD_VS, CORONA_FS],
  glow: [QUAD_VS, GLOW_FS],
  meteor: [QUAD_VS, METEOR_FS],
  flare: [QUAD_VS, FLARE_FS],
  lum: [FULL_VS, LUM_FS],
  down: [FULL_VS, DOWN_FS],
  up: [FULL_VS, UP_FS],
  comp: [FULL_VS, COMP_FS]
};
function startProgram(gl, name, vsSrc, fsSrc) {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  const p = gl.createProgram();
  if (!vs || !fs || !p) return null;
  gl.shaderSource(vs, vsSrc);
  gl.compileShader(vs);
  gl.shaderSource(fs, fsSrc);
  gl.compileShader(fs);
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  return { p, vs, fs, name };
}
function finishProgram(gl, pp) {
  const ok = gl.getProgramParameter(pp.p, gl.LINK_STATUS);
  if (!ok) {
    if (!gl.isContextLost())
      console.warn(
        `CometOrbit ${pp.name}:`,
        gl.getShaderInfoLog(pp.vs) || gl.getShaderInfoLog(pp.fs) || gl.getProgramInfoLog(pp.p)
      );
  }
  gl.deleteShader(pp.vs);
  gl.deleteShader(pp.fs);
  if (!ok) {
    gl.deleteProgram(pp.p);
    return null;
  }
  const u = /* @__PURE__ */ new Map();
  const n = gl.getProgramParameter(pp.p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(pp.p, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, "");
    const loc = gl.getUniformLocation(pp.p, info.name);
    if (loc) u.set(name, { loc, c: new Float64Array(4).fill(NaN) });
  }
  return { p: pp.p, u };
}
const FMT_PACKED = 0;
const FMT_HALF = 1;
const FMT_BYTE = 2;
function makeTarget(gl, w, h, fmt) {
  const tex = gl.createTexture();
  const fb = gl.createFramebuffer();
  if (!tex || !fb) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (fmt === FMT_PACKED) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R11F_G11F_B10F, w, h, 0, gl.RGB, gl.HALF_FLOAT, null);
  else if (fmt === FMT_HALF) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!ok) {
    gl.deleteTexture(tex);
    gl.deleteFramebuffer(fb);
    return null;
  }
  return { fb, tex, w, h };
}
function dropTarget(gl, t) {
  if (!t) return;
  gl.deleteTexture(t.tex);
  gl.deleteFramebuffer(t.fb);
}
function makeLayer(gl, attrs, n, layout, hoverLoc) {
  const vao = gl.createVertexArray();
  const stat = gl.createBuffer();
  const hover = gl.createBuffer();
  if (!vao || !stat || !hover) return null;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, stat);
  gl.bufferData(gl.ARRAY_BUFFER, attrs, gl.STATIC_DRAW);
  const stride = layout.reduce((a, b) => a + b, 0) * 4;
  let off = 0;
  layout.forEach((size, loc) => {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
    off += size * 4;
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, hover);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(n * 2), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(hoverLoc);
  gl.vertexAttribPointer(hoverLoc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return { vao, stat, hover, n };
}
function dropLayer(gl, l) {
  if (!l) return;
  gl.deleteVertexArray(l.vao);
  gl.deleteBuffer(l.stat);
  gl.deleteBuffer(l.hover);
}
const STAR_LAYOUT = [1, 1, 1, 3, 1, 1, 1, 1, 1, 1];
const DUST_LAYOUT = [3, 1, 3, 3, 1, 1, 1];
function newGuide() {
  return { held: false, tx: 0, ty: 0, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, bx: 0, by: 0, bvx: 0, bvy: 0 };
}
function stepGuide(e, dt, free = !e.held) {
  e.px = e.x;
  e.py = e.y;
  const rest = (e.x - e.tx) ** 2 + (e.y - e.ty) ** 2 + (e.bx - e.tx) ** 2 + (e.by - e.ty) ** 2 + e.vx * e.vx + e.vy * e.vy + e.bvx * e.bvx + e.bvy * e.bvy;
  if (rest < 1e-7) {
    const moved = e.x !== e.tx || e.y !== e.ty || e.bx !== e.tx || e.by !== e.ty;
    e.x = e.bx = e.tx;
    e.y = e.by = e.ty;
    e.vx = e.vy = e.bvx = e.bvy = 0;
    return moved;
  }
  const r = Math.min(dt, 0.05);
  const o = Math.max(1, Math.ceil(120 * r));
  const i = r / o * (free ? SLOW_RETURN : 1);
  const n = free ? SPRING_FREE : SPRING_HELD;
  for (let s = 0; s < o; s++) {
    e.vx += ((e.tx - e.x) * n - SPRING_DAMP * e.vx) * i;
    e.x += e.vx * i;
    e.bvx += ((e.x - e.bx) * BEND_K - BEND_DAMP * e.bvx) * i;
    e.bx += e.bvx * i;
    e.vy += ((e.ty - e.y) * n - SPRING_DAMP * e.vy) * i;
    e.y += e.vy * i;
    e.bvy += ((e.y - e.by) * BEND_K - BEND_DAMP * e.bvy) * i;
    e.by += e.bvy * i;
  }
  return true;
}
function CometOrbit(props) {
  const {
    colors,
    background = "#000308",
    streams,
    starSize = 100,
    scale = 100,
    look,
    placement,
    entrance,
    interaction,
    speed = 5,
    advanced,
    style
  } = props;
  const settings = useMemo(
    () => ({
      colors: { ...DEFAULT_COLORS, ...colors },
      background: background || DEFAULT_BACKGROUND,
      streams: { ...DEFAULT_STREAMS, ...streams },
      starSize: clamp(num(starSize, DEFAULT_STAR_SIZE), 10, 400),
      scale: clamp(num(scale, DEFAULT_SCALE), 10, 100),
      look: { ...DEFAULT_LOOK, ...look },
      placement: { ...DEFAULT_PLACEMENT, ...placement },
      entrance: { ...DEFAULT_ENTRANCE, ...entrance },
      interaction: { ...DEFAULT_INTERACTION, ...interaction },
      speed: clamp(num(speed, DEFAULT_SPEED), 0, 10),
      adv: { ...DEFAULT_ADVANCED, ...advanced }
    }),
    [colors, background, streams, starSize, scale, look, placement, entrance, interaction, speed, advanced]
  );
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const sunHandleRef = useRef(null);
  const starHandleRef = useRef(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const wakeRef = useRef(null);
  useEffect(() => {
    wakeRef.current?.();
  }, [settings]);
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const sunHandle = sunHandleRef.current;
    const starHandle = starHandleRef.current;
    if (!root || !canvas || !sunHandle || !starHandle) return;
    let inEditor = false;
    try {
      inEditor = RenderTarget.current() === RenderTarget.canvas;
    } catch {
      inEditor = false;
    }
    let gl = null;
    let progs = {};
    let pendingProgs = [];
    let parallel = false;
    let ready = false;
    let failed = false;
    let lost = false;
    let disposed = false;
    let fmt = FMT_BYTE;
    let quadVao = null;
    let quadBuf = null;
    let skyVao = null;
    let skyBuf = null;
    let sparkVao = null;
    let sparkBuf = null;
    let scene = null;
    let lum = null;
    let downs = [];
    let ups = [];
    let bloomKey = "";
    let W = 0;
    let H = 0;
    let shown = 1;
    let ladder = 1;
    let rect = null;
    let rectStale = true;
    let raf = 0;
    let lastTick = 0;
    let nextDue = 0;
    let visible = document.visibilityState !== "hidden";
    let onScreen = true;
    let reduced = false;
    let dirty = true;
    let revealed = false;
    let slowFrames = 0;
    let fastFrames = 0;
    let ladderCooldown = 0;
    let flowClock = 0;
    let sunClock = 0;
    let intro = 0;
    let introWait = -1;
    let firstDraw = false;
    const gold = newGuide();
    const blue = newGuide();
    const orbit = { age: 1, mx: 0, my: 0 };
    let paths = [];
    let genKey = "";
    let skyKey = "";
    let skyRest = 0;
    let skyTotal = 0;
    let curveCache = null;
    let scrollE = 0;
    let scrollDirty = true;
    let ptrCX = 0;
    let ptrCY = 0;
    let ptrIn = false;
    let ptrMouse = true;
    let ptrButtons = 0;
    let ptrMoved = false;
    let lastLX = NaN;
    let lastLY = NaN;
    let stroke = null;
    let hoverZ = 0;
    let hoverActive = false;
    let ptrLX = 0;
    let ptrLY = 0;
    const bodyGlow = [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ];
    let drag = null;
    let press = null;
    let gatherG = 0;
    let gatherX = 0;
    let gatherY = 0;
    let coreFlash = 0;
    let coreCol = [1, 1, 1];
    const pulses = [];
    let parYaw = 0;
    let parPitch = 0;
    const spX = new Float32Array(MAX_SPARKS);
    const spY = new Float32Array(MAX_SPARKS);
    const spVX = new Float32Array(MAX_SPARKS);
    const spVY = new Float32Array(MAX_SPARKS);
    const spAge = new Float32Array(MAX_SPARKS).fill(1e9);
    const spLife = new Float32Array(MAX_SPARKS).fill(1);
    const spSize = new Float32Array(MAX_SPARKS);
    const spBright = new Float32Array(MAX_SPARKS);
    const spCol = new Float32Array(MAX_SPARKS * 3);
    const spInfall = new Uint8Array(MAX_SPARKS);
    const spR0 = new Float32Array(MAX_SPARKS);
    const spTheta = new Float32Array(MAX_SPARKS);
    const spOmega = new Float32Array(MAX_SPARKS);
    let infallAcc = 0;
    let infallDir = 1;
    let spHead = 0;
    let spAlive = 0;
    let trailAcc = 0;
    const sparkData = new Float32Array((MAX_SPARKS + 1) * 8);
    let sparkCount = 0;
    const meteors = [];
    let meteorWait = 2 + Math.random() * 4;
    const rnd = Math.random;
    const view = {
      S: 1,
      k: 1,
      skyK: 1,
      offX: 0,
      offY: 0,
      rc: 1,
      rs: 0,
      tc: 1,
      ts: 0,
      cy: 1,
      sy: 0,
      cp: 1,
      sp: 0,
      pr: 1,
      sMul: 1
    };
    const tmp = [0, 0, 0];
    const contentPx = (x, y, z, out) => {
      const v = view;
      let px = x * v.cy + z * v.sy;
      let pz = -x * v.sy + z * v.cy;
      const py = y * v.cp - pz * v.sp;
      pz = y * v.sp + pz * v.cp;
      const ty = py * v.tc + pz * v.ts;
      const tz = -py * v.ts + pz * v.tc;
      const s2 = PERSPECTIVE / Math.max(PERSPECTIVE - (tz - pz), 0.05 * PERSPECTIVE);
      px *= s2 * v.k;
      const qy = ty * s2 * v.k;
      const rx = px * v.rc + qy * v.rs;
      const ry = -px * v.rs + qy * v.rc;
      out[0] = W * 0.5 + rx + v.offX;
      out[1] = H * 0.5 - ry + v.offY;
      out[2] = s2;
      return out;
    };
    const flowRate = (s2) => reduced ? 0 : s2.speed / 5;
    const genConfig = (s2) => ({
      density: STAR_DENSITY * clamp(num(s2.streams.stars, 5), 0, 10) / 5,
      dust: DUST_DENSITY * clamp(num(s2.streams.dust, 5), 0, 10) / 5,
      scatter: clamp(num(s2.adv.scatter, 0.36), 0, 0.45),
      bunching: clamp(num(s2.adv.bunching, 0.08), 0, 0.98),
      taper: clamp(num(s2.adv.taper, 0.12), 0, 1)
    });
    const dispersion = (s2) => {
      const v = clamp(num(s2.streams.spread, 5), 0, 10);
      return v <= 5 ? TRAIL_DISPERSION * v / 5 : TRAIL_DISPERSION + (1 - TRAIL_DISPERSION) * (v - 5) / 5;
    };
    const disposePaths = () => {
      if (gl && !gl.isContextLost()) {
        for (const p of paths) {
          dropLayer(gl, p.stars.gl);
          dropLayer(gl, p.dust?.gl ?? null);
          if (p.tex) gl.deleteTexture(p.tex);
        }
      }
      paths = [];
    };
    let genSettings = null;
    let colorKey = "";
    const ensurePaths = () => {
      if (!gl) return;
      const s2 = settingsRef.current;
      if (s2 === genSettings && paths.length) return;
      genSettings = s2;
      const cfg = genConfig(s2);
      const depth = clamp(num(s2.adv.depth, 1.4), 0, 2);
      const sun = resolveRgb(root, s2.colors.sun || DEFAULT_COLORS.sun);
      const star = resolveRgb(root, s2.colors.star || DEFAULT_COLORS.star);
      const key = [cfg.density, cfg.dust, cfg.scatter, cfg.bunching, cfg.taper, depth].join("|");
      const ckey = sun.join() + "|" + star.join();
      const goldPal = paletteOf(sun, DEFAULT_COLORS.sun, GOLD_PALETTE);
      const bluePal = paletteOf(star, DEFAULT_COLORS.star, BLUE_PALETTE);
      if (key === genKey && paths.length) {
        if (ckey !== colorKey) {
          colorKey = ckey;
          for (const p of paths) {
            const sd = p.stars.star;
            const pal = p.def.gold ? goldPal : bluePal;
            p.flareColor = lin(pal[0]);
            if (!sd || !p.stars.gl) continue;
            paintStars(sd, pal);
            gl.bindBuffer(gl.ARRAY_BUFFER, p.stars.gl.stat);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, sd.attrs);
          }
        }
        return;
      }
      genKey = key;
      colorKey = ckey;
      const prevOffsets = paths.map((p) => [p.motionOffset, p.travel]);
      disposePaths();
      if (!curveCache || curveCache.depth !== depth) {
        curveCache = {
          depth,
          curves: PATHS.map((d, i) => new StreamCurve(new TwoBezier(d.pts), d.depth, depth, 0.82 * i))
        };
      }
      PATHS.forEach((def, idx) => {
        if (def.gold) return;
        const curve = curveCache.curves[idx];
        const pal = def.gold ? goldPal : bluePal;
        const sd = buildStars(curve, def, idx, cfg);
        paintStars(sd, pal);
        const dd = buildDust(curve, def, idx, cfg);
        const mkLayer = (star2, dust2) => {
          const n = star2 ? star2.n : dust2 ? dust2.n : 0;
          return {
            star: star2,
            dust: dust2,
            n,
            st: new Float32Array(n * 4),
            sx: new Float32Array(n),
            sy: new Float32Array(n),
            ss: new Float32Array(n),
            out: new Float32Array(n * 2),
            moving: false,
            upload: false,
            gl: null
          };
        };
        const stars = mkLayer(sd, null);
        stars.gl = makeLayer(gl, sd.attrs, sd.n, STAR_LAYOUT, 10);
        const dust = dd ? mkLayer(null, dd) : null;
        if (dust && dd) dust.gl = makeLayer(gl, dd.attrs, dd.n, DUST_LAYOUT, 7);
        const tex = gl.createTexture();
        if (tex) {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 512, 1, 0, gl.RGBA, gl.FLOAT, sd.pathData);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        const speedSigned = flowSign(curve, def.speed);
        const prev = prevOffsets[idx];
        paths.push({
          def,
          idx,
          curve,
          speed: speedSigned,
          stars,
          dust,
          tex,
          flareColor: lin(pal[0]),
          motionOffset: prev ? prev[0] : 0,
          travel: prev ? prev[1] : def.phase
        });
      });
    };
    let skySettings = null;
    let skyAspect = 0;
    const ensureSky = () => {
      if (!gl || !W || !H) return;
      const s2 = settingsRef.current;
      const aspect = W / H;
      if (s2 === skySettings && aspect === skyAspect && skyVao) return;
      skySettings = s2;
      skyAspect = aspect;
      const mul = clamp(num(s2.streams.sky, 5), 0, 10) / 5;
      const cool = lin(resolveRgb(root, s2.colors.star || DEFAULT_COLORS.star));
      const warm = lin(resolveRgb(root, s2.colors.sun || DEFAULT_COLORS.sun));
      const key = [aspect.toFixed(3), mul, cool.join(), warm.join()].join("|");
      if (key === skyKey) return;
      skyKey = key;
      const sky = buildSky(aspect, mul, cool, warm);
      skyRest = sky.rest;
      skyTotal = sky.total;
      if (!skyVao) {
        skyVao = gl.createVertexArray();
        skyBuf = gl.createBuffer();
        if (!skyVao || !skyBuf) return;
        gl.bindVertexArray(skyVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
        const stride = 9 * 4;
        const lay = [3, 3, 1, 1, 1];
        let off = 0;
        lay.forEach((size, loc) => {
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
          off += size * 4;
        });
        gl.bindVertexArray(null);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
      gl.bufferData(gl.ARRAY_BUFFER, sky.attrs, gl.STATIC_DRAW);
    };
    const ensureTargets = () => {
      if (!gl) return;
      const bw = canvas.width;
      const bh = canvas.height;
      if (!scene || scene.w !== bw || scene.h !== bh) {
        dropTarget(gl, scene);
        scene = makeTarget(gl, bw, bh, fmt);
        while (!scene && fmt < FMT_BYTE) {
          fmt++;
          bloomKey = "";
          scene = makeTarget(gl, bw, bh, fmt);
        }
      }
      const S = view.S;
      let bs = Math.min(REF_H / Math.max(S, 1), bw / Math.max(W, 1));
      const px = W * H * bs * bs;
      if (px > 13e5) bs *= Math.sqrt(13e5 / px);
      const lw = Math.max(2, Math.round(W * bs));
      const lh = Math.max(2, Math.round(H * bs));
      const key = `${lw}x${lh}`;
      if (key !== bloomKey) {
        bloomKey = key;
        dropTarget(gl, lum);
        downs.forEach((t) => dropTarget(gl, t));
        ups.forEach((t) => dropTarget(gl, t));
        downs = [];
        ups = [];
        lum = makeTarget(gl, lw, lh, fmt);
        let w = lw;
        let h = lh;
        for (let i = 0; i < BLOOM_LEVELS; i++) {
          w = Math.max(1, Math.round(w * 0.5));
          h = Math.max(1, Math.round(h * 0.5));
          const d = makeTarget(gl, w, h, fmt);
          if (d) downs.push(d);
          if (i < BLOOM_LEVELS - 1) {
            const u = makeTarget(gl, w, h, fmt);
            if (u) ups.push(u);
          }
        }
      }
    };
    const u1 = (p, n, a) => {
      const e = p.u.get(n);
      if (!e || e.c[0] === a) return;
      e.c[0] = a;
      gl.uniform1f(e.loc, a);
    };
    const u2 = (p, n, a, b) => {
      const e = p.u.get(n);
      if (!e || e.c[0] === a && e.c[1] === b) return;
      e.c[0] = a;
      e.c[1] = b;
      gl.uniform2f(e.loc, a, b);
    };
    const u3 = (p, n, a, b, c) => {
      const e = p.u.get(n);
      if (!e || e.c[0] === a && e.c[1] === b && e.c[2] === c) return;
      e.c[0] = a;
      e.c[1] = b;
      e.c[2] = c;
      gl.uniform3f(e.loc, a, b, c);
    };
    const u4 = (p, n, a, b, c, d) => {
      const e = p.u.get(n);
      if (!e || e.c[0] === a && e.c[1] === b && e.c[2] === c && e.c[3] === d) return;
      e.c[0] = a;
      e.c[1] = b;
      e.c[2] = c;
      e.c[3] = d;
      gl.uniform4f(e.loc, a, b, c, d);
    };
    const uv4 = (p, n, v) => {
      const e = p.u.get(n);
      if (e) gl.uniform4fv(e.loc, v);
    };
    const uv3 = (p, n, v) => {
      const e = p.u.get(n);
      if (e) gl.uniform3fv(e.loc, v);
    };
    const uv2 = (p, n, v) => {
      const e = p.u.get(n);
      if (e) gl.uniform2fv(e.loc, v);
    };
    const ui = (p, n, v) => {
      const e = p.u.get(n);
      if (!e || e.c[0] === v) return;
      e.c[0] = v;
      gl.uniform1i(e.loc, v);
    };
    const setTransform = (p) => {
      const v = view;
      u2(p, "uFrame", W, H);
      u1(p, "uK", v.k);
      u1(p, "uSkyK", v.skyK);
      u2(p, "uOff", v.offX, v.offY);
      u2(p, "uRoll", v.rc, v.rs);
      u2(p, "uTilt", v.tc, v.ts);
      u1(p, "uPersp", PERSPECTIVE);
      u4(p, "uPar", v.cy, v.sy, v.cp, v.sp);
      u1(p, "uOrbitAge", orbit.age);
    };
    const setup = () => {
      failed = false;
      ready = false;
      let ctx = null;
      try {
        ctx = canvas.getContext("webgl2", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: "low-power",
          preserveDrawingBuffer: false
        });
      } catch {
        ctx = null;
      }
      if (!ctx) {
        failed = true;
        return;
      }
      gl = ctx;
      fmt = gl.getExtension("EXT_color_buffer_float") ? FMT_PACKED : gl.getExtension("EXT_color_buffer_half_float") ? FMT_HALF : FMT_BYTE;
      parallel = !!gl.getExtension("KHR_parallel_shader_compile");
      progs = {};
      pendingProgs = [];
      for (const name of Object.keys(PROGRAMS)) {
        const [vs, fs] = PROGRAMS[name];
        const pp = startProgram(gl, name, vs, fs);
        if (!pp) {
          failed = true;
          return;
        }
        pendingProgs.push(pp);
      }
    };
    const linkDone = () => {
      if (!gl || !parallel) return true;
      for (const pp of pendingProgs) if (!gl.getProgramParameter(pp.p, COMPLETION_STATUS_KHR)) return false;
      return true;
    };
    const finishSetup = () => {
      if (!gl) return false;
      for (const pp of pendingProgs) {
        const p2 = finishProgram(gl, pp);
        if (!p2) {
          failed = true;
          pendingProgs = [];
          return false;
        }
        progs[pp.name] = p2;
      }
      pendingProgs = [];
      quadVao = gl.createVertexArray();
      quadBuf = gl.createBuffer();
      sparkVao = gl.createVertexArray();
      sparkBuf = gl.createBuffer();
      if (!quadVao || !quadBuf || !sparkVao || !sparkBuf) {
        failed = true;
        return false;
      }
      gl.bindVertexArray(quadVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(sparkVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf);
      gl.bufferData(gl.ARRAY_BUFFER, sparkData.byteLength, gl.DYNAMIC_DRAW);
      const lay = [2, 1, 1, 3, 1];
      let off = 0;
      lay.forEach((size, loc) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 32, off);
        off += size * 4;
      });
      gl.bindVertexArray(null);
      const p = progs;
      gl.useProgram(p.star.p);
      ui(p.star, "uPathTexture", 0);
      gl.useProgram(p.lum.p);
      ui(p.lum, "uInput", 0);
      gl.useProgram(p.down.p);
      ui(p.down, "uInput", 0);
      gl.useProgram(p.up.p);
      ui(p.up, "uInput", 0);
      ui(p.up, "uSupport", 1);
      gl.useProgram(p.comp.p);
      ui(p.comp, "uScene", 0);
      ui(p.comp, "uBloom", 1);
      gl.useProgram(p.flare.p);
      ui(p.flare, "uBloom", 1);
      genKey = "";
      genSettings = null;
      skyKey = "";
      skySettings = null;
      bloomKey = "";
      scene = null;
      ensurePaths();
      ensureSky();
      ready = true;
      return true;
    };
    const updateView = () => {
      const s2 = settingsRef.current;
      const v = view;
      const S = Math.max(1, Math.min(H, W * REF_H / REF_W));
      v.S = S;
      v.sMul = S / REF_H;
      v.skyK = S / WORLD_H;
      v.k = v.skyK * (clamp(num(s2.scale, 100), 10, 100) / 100);
      const pl = s2.placement;
      v.offX = clamp(num(pl.x, 0), -50, 50) / 100 * W;
      v.offY = clamp(num(pl.y, 0), -50, 50) / 100 * H;
      const a = clamp(num(pl.angle, 0), -180, 180) * Math.PI / 180;
      v.rc = Math.cos(a);
      v.rs = Math.sin(a);
      const t = clamp(num(pl.tilt, 0), -80, 80) * Math.PI / 180;
      v.tc = Math.cos(t);
      v.ts = Math.sin(t);
      v.cy = Math.cos(parYaw);
      v.sy = Math.sin(parYaw);
      v.cp = Math.cos(parPitch);
      v.sp = Math.sin(parPitch);
      v.pr = canvas.width / Math.max(W, 1);
    };
    const resizeBuffer = () => {
      if (!W || !H) return;
      const s2 = settingsRef.current;
      const maxPr = clamp(num(s2.adv.maxPixelRatio, 2), 0.5, 3);
      const dpr = window.devicePixelRatio || 1;
      let pr = Math.min(maxPr, dpr * clamp(shown, 1, 2));
      pr = Math.max(Math.min(pr, 1), pr * ladder);
      const px = W * H * pr * pr;
      if (px > MAX_PIXELS) pr = Math.max(Math.min(pr, 1), pr * Math.sqrt(MAX_PIXELS / px));
      const bw = Math.max(1, Math.round(W * pr));
      const bh = Math.max(1, Math.round(H * pr));
      let resized = false;
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
        resized = true;
      }
      dirty = true;
      if (resized && ready && !lost && firstDraw) {
        updateView();
        ensureSky();
        draw();
      }
    };
    const readRect = () => {
      if (rectStale || !rect) {
        rect = root.getBoundingClientRect();
        rectStale = false;
        if (W > 0) {
          const sh = rect.width / W;
          if (Math.abs(sh - shown) / Math.max(shown, 1e-3) > 0.05) {
            shown = sh;
            resizeBuffer();
          }
        }
      }
      return rect;
    };
    const toLayout = (cx, cy) => {
      const r = readRect();
      return [(cx - r.left) / Math.max(r.width, 1) * W, (r.bottom - cy) / Math.max(r.height, 1) * H];
    };
    const bodyWorld = (which) => {
      const base = which === gold ? SUN_AT : STAR_AT;
      return [base[0] + which.x, base[1] + which.y];
    };
    let palCache = null;
    const palettes = (s2) => {
      if (palCache && palCache.s === s2) return palCache;
      const gold2 = paletteOf(resolveRgb(root, s2.colors.sun || DEFAULT_COLORS.sun), DEFAULT_COLORS.sun, GOLD_PALETTE).map(lin);
      const blue2 = paletteOf(resolveRgb(root, s2.colors.star || DEFAULT_COLORS.star), DEFAULT_COLORS.star, BLUE_PALETTE).map(lin);
      palCache = { s: s2, gold: gold2, blue: blue2 };
      return palCache;
    };
    const emitSpark = (x, y, vx, vy, warmBias) => {
      const s2 = settingsRef.current;
      const i = spHead;
      spHead = (spHead + 1) % MAX_SPARKS;
      const sm = Math.max(view.sMul, 0.45);
      const a = rnd() * TAU;
      const sp = (8 + 26 * rnd()) * sm;
      const j = (rnd() - 0.5) * 10 * sm;
      spInfall[i] = 0;
      spX[i] = x - Math.sin(a) * j;
      spY[i] = y + Math.cos(a) * j;
      spVX[i] = vx * 0.12 + Math.cos(a) * sp;
      spVY[i] = vy * 0.12 + Math.sin(a) * sp - 6 * sm;
      spAge[i] = 0;
      spLife[i] = 0.8 + 1.1 * rnd();
      const big = rnd();
      spSize[i] = (1.4 + 3.4 * big * big) * sm;
      spBright[i] = 1 + 2.4 * Math.pow(rnd(), 2.2);
      const pals = palettes(s2);
      const pal = rnd() < warmBias ? pals.gold : pals.blue;
      const c = pal[Math.floor(rnd() * 5) % 5];
      spCol[i * 3] = c[0];
      spCol[i * 3 + 1] = c[1];
      spCol[i * 3 + 2] = c[2];
    };
    const emitInfall = (warmBias) => {
      const s2 = settingsRef.current;
      const i = spHead;
      spHead = (spHead + 1) % MAX_SPARKS;
      const sm = Math.max(view.sMul, 0.45);
      spInfall[i] = 1;
      spR0[i] = (0.1 + 0.24 * Math.sqrt(rnd())) * view.S;
      spTheta[i] = rnd() * TAU;
      spOmega[i] = (1.1 + 1.3 * rnd()) * infallDir;
      spAge[i] = 0;
      spLife[i] = 0.8 + 0.7 * rnd();
      spVX[i] = 0;
      spVY[i] = 0;
      const big = rnd();
      spSize[i] = (1.3 + 2.6 * big * big) * sm;
      spBright[i] = 0.9 + 1.9 * Math.pow(rnd(), 2);
      const pals = palettes(s2);
      const pal = rnd() < warmBias ? pals.gold : pals.blue;
      const c = pal[Math.floor(rnd() * 5) % 5];
      spCol[i * 3] = c[0];
      spCol[i * 3 + 1] = c[1];
      spCol[i * 3 + 2] = c[2];
      spX[i] = gatherX + Math.cos(spTheta[i]) * spR0[i];
      spY[i] = gatherY + Math.sin(spTheta[i]) * spR0[i];
    };
    const nearColor = (s2, bias) => {
      const pals = palettes(s2);
      return bias >= 0.5 ? pals.gold[0] : pals.blue[0];
    };
    const warmBiasAt = (x, y) => {
      const a = bodyWorld(gold);
      const b = bodyWorld(blue);
      contentPx(a[0], a[1], SUN_Z, tmp);
      const ds = Math.hypot(x - tmp[0], y - tmp[1]);
      contentPx(b[0], b[1], 0.5, tmp);
      const db = Math.hypot(x - tmp[0], y - tmp[1]);
      return clamp(db / Math.max(ds + db, 1), 0.08, 0.92);
    };
    let busyFlag = false;
    const step = (dtRaw) => {
      const s2 = settingsRef.current;
      const it = s2.interaction;
      const dt = Math.min(dtRaw, 0.1);
      const z = Math.min(dtRaw, 0.05);
      const rate = flowRate(s2);
      const zf = z * rate;
      busyFlag = false;
      updateView();
      const v = view;
      const sm = v.sMul;
      flowClock += zf;
      sunClock += z * (reduced ? 0 : clamp(num(s2.look.sunActivity, 3), 0, 10) * 0.25 * (s2.speed / 5));
      const animate = bool(s2.entrance.animate, true) && !reduced;
      if (introWait < 0) introWait = animate ? Math.max(0, num(s2.entrance.delay, 0)) : 0;
      if (!animate) intro = Math.max(intro, INTRO_SPAN + 1);
      else if (introWait > 0) {
        introWait = Math.max(0, introWait - dt);
        busyFlag = true;
      } else if (intro < INTRO_SPAN + 0.5) {
        const dur = clamp(num(s2.entrance.duration, 3.3), 0.3, 20);
        intro += INTRO_RATE * dt * (3.35 / dur);
        busyFlag = true;
      }
      const g0x = gold.x;
      const g0y = gold.y;
      const b0x = blue.x;
      const b0y = blue.y;
      if (orbit.age >= 1) {
        const m1 = stepGuide(gold, z);
        const m2 = stepGuide(blue, z);
        if (m1 || m2) busyFlag = true;
        const tx = SUN_AT[0] + gold.x;
        const ty2 = SUN_AT[1] + gold.y;
        const nx = STAR_AT[0] + blue.x;
        const ny2 = STAR_AT[1] + blue.y;
        const l = tx - nx;
        const u = ty2 - ny2;
        const c = gold.x - gold.px;
        const h = gold.y - gold.py;
        const p = blue.x - blue.px;
        const f = blue.y - blue.py;
        const d = c - p;
        const m = h - f;
        const g = clamp((l * d + u * m) / Math.max(d * d + m * m, 1e-9), 0, 1);
        if (Math.hypot(l - g * d, u - g * m) < MEET_DISTANCE && bool(it.drag, true)) {
          orbit.mx = (tx + nx - g * (c + p)) / 2;
          orbit.my = (ty2 + ny2 - g * (h + f)) / 2;
          orbit.age = 0;
          for (const a of [gold, blue]) {
            if (!a.held) {
              a.vx *= 0.18;
              a.vy *= 0.18;
              a.bvx *= 0.18;
              a.bvy *= 0.18;
            }
            a.held = false;
          }
          if (drag) {
            drag = null;
            root.style.cursor = "";
          }
        }
      } else {
        const base = clamp(num(s2.adv.whirlTime, 8.4), 2, 30);
        const i = lerp(base, base * (15 / 8.4), smootherstep(orbit.age, 0.45, 0.72));
        orbit.age = Math.min(1, orbit.age + z / i);
        const n = 1 - smootherstep(orbit.age, 0.55, 1);
        for (const [a, rest] of [
          [gold, SUN_AT],
          [blue, STAR_AT]
        ]) {
          a.tx = (orbit.mx - rest[0]) * n;
          a.ty = (orbit.my - rest[1]) * n;
          stepGuide(a, z, false);
        }
        busyFlag = true;
      }
      if (scrollDirty) {
        scrollDirty = false;
        let e = 0;
        if (bool(it.scroll, true) && !inEditor && !reduced) {
          const r = readRect();
          e = clamp(-r.top / Math.max(window.innerHeight, 1), 0, 1);
        }
        if (e !== scrollE) {
          scrollE = e;
          busyFlag = true;
        }
      }
      let lx = ptrLX;
      let ly = ptrLY;
      if (ptrMoved) {
        ptrMoved = false;
        [lx, ly] = toLayout(ptrCX, ptrCY);
        ptrLX = lx;
        ptrLY = ly;
        const hoverable = ptrIn && ptrMouse && ptrButtons === 0 && !drag;
        if (hoverable && Number.isFinite(lastLX)) {
          const dx = clamp(lx - lastLX, -60, 60);
          const dy = clamp(ly - lastLY, -60, 60);
          if (dx || dy) {
            const prev = stroke;
            stroke = {
              x: lx,
              y: ly,
              dx: clamp((prev ? prev.dx : 0) + dx, -80, 80),
              dy: clamp((prev ? prev.dy : 0) + dy, -80, 80)
            };
            if (bool(it.trail, true) && !reduced) {
              const dist = Math.hypot(dx, dy);
              trailAcc += dist;
              const spacing = 5 * Math.max(sm, 0.5);
              let k = 0;
              const vx = dx / Math.max(z, 1 / 120);
              const vy = dy / Math.max(z, 1 / 120);
              const bias = warmBiasAt(lx, ly);
              while (trailAcc >= spacing && k < 12) {
                trailAcc -= spacing;
                const f = trailAcc / Math.max(dist, 1e-3);
                emitSpark(lx - dx * f, ly - dy * f, vx, vy, bias);
                k++;
              }
            }
          }
        }
        lastLX = ptrIn ? lx : NaN;
        lastLY = ptrIn ? ly : NaN;
        busyFlag = true;
      }
      hoverActive = ptrIn && ptrMouse && ptrButtons === 0 && !drag && !press;
      const hoverAmt = clamp(num(it.hover, 5), 0, 10) / 5;
      if (drag) {
        const r = readRect();
        const [gx0, gy0] = toLayout(clamp(ptrCX, r.left, r.right), clamp(ptrCY, r.top, r.bottom));
        const gx = gx0 + drag.ox;
        const gy = gy0 + drag.oy;
        const base = drag.which === gold ? SUN_AT : STAR_AT;
        const zz = drag.which === gold ? SUN_Z : 0.5;
        let tx = drag.which.tx;
        let ty2 = drag.which.ty;
        const a = [0, 0, 0];
        const bq = [0, 0, 0];
        const cq = [0, 0, 0];
        for (let k = 0; k < 4; k++) {
          contentPx(base[0] + tx, base[1] + ty2, zz, a);
          const ex = gx - a[0];
          const ey = gy - a[1];
          if (Math.abs(ex) + Math.abs(ey) < 0.01) break;
          contentPx(base[0] + tx + 0.01, base[1] + ty2, zz, bq);
          contentPx(base[0] + tx, base[1] + ty2 + 0.01, zz, cq);
          const j00 = (bq[0] - a[0]) / 0.01;
          const j10 = (bq[1] - a[1]) / 0.01;
          const j01 = (cq[0] - a[0]) / 0.01;
          const j11 = (cq[1] - a[1]) / 0.01;
          const det = j00 * j11 - j01 * j10;
          if (Math.abs(det) < 1e-9) break;
          tx += (ex * j11 - ey * j01) / det;
          ty2 += (ey * j00 - ex * j10) / det;
        }
        drag.which.tx = tx;
        drag.which.ty = ty2;
        busyFlag = true;
        if (bool(it.trail, true) && !reduced && (Math.abs(drag.which.x - drag.which.px) + Math.abs(drag.which.y - drag.which.py)) * v.k > 0.6) {
          const w = bodyWorld(drag.which);
          contentPx(w[0], w[1], drag.which === gold ? SUN_Z : 0.5, tmp);
          const mvx = (drag.which.x - drag.which.px) * v.k / Math.max(z, 1 / 120);
          const mvy = -(drag.which.y - drag.which.py) * v.k / Math.max(z, 1 / 120);
          if (rnd() < 0.6) emitSpark(tmp[0], tmp[1], mvx * 0.5, mvy * 0.5, drag.which === gold ? 0.95 : 0.05);
        }
      }
      const pressMode = s2.interaction.press ?? "gather";
      if (press && pressMode === "gather" && !reduced) {
        const held = (performance.now() - press.t) / 1e3;
        const target = held < 0.1 ? 0 : 1 - Math.exp(-(held - 0.1) / 0.55);
        gatherG = damp(gatherG, target, 10, dt);
        gatherX = lx;
        gatherY = ly;
        const bias = warmBiasAt(lx, ly);
        coreCol = nearColor(s2, bias);
        if (held >= 0.1) {
          infallAcc += dt * (18 + 70 * gatherG);
          let k = 0;
          while (infallAcc >= 1 && k < 6) {
            infallAcc -= 1;
            emitInfall(bias);
            k++;
          }
        }
        busyFlag = true;
      } else if (gatherG > 0) {
        gatherG = Math.max(0, gatherG - dt * 3);
        busyFlag = true;
      }
      if (coreFlash > 0) {
        coreFlash = Math.max(0, coreFlash - dt / 0.45);
        busyFlag = true;
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.r0 = p.age * PULSE_SPEED * v.S;
        p.age += dt;
        if (p.age > PULSE_LIFE) pulses.splice(i, 1);
      }
      if (pulses.length) busyFlag = true;
      const par = reduced ? 0 : clamp(num(it.parallax, 4), 0, 10) * Math.PI / 180;
      let ty = 0;
      let tp = 0;
      if (par > 0 && hoverActive && W > 0) {
        ty = (lx / W - 0.5) * 2 * par;
        tp = (ly / H - 0.5) * 2 * par;
      }
      const ny = damp(parYaw, ty, 3, dt);
      const np = damp(parPitch, tp, 3, dt);
      if (Math.abs(ny - ty) + Math.abs(np - tp) > 1e-5) busyFlag = true;
      parYaw = Math.abs(ny - ty) < 1e-5 ? ty : ny;
      parPitch = Math.abs(np - tp) < 1e-5 ? tp : np;
      updateView();
      const hz = damp(hoverZ, hoverActive ? 1 : 0, 14, dt);
      if (Math.abs(hz - hoverZ) > 1e-4) busyFlag = true;
      hoverZ = Math.abs(hz - (hoverActive ? 1 : 0)) < 1e-4 ? hoverActive ? 1 : 0 : hz;
      const c14 = 1 - Math.exp(-14 * dt);
      const bodies = [
        { g: gold, base: SUN_AT, r: SUN_GLOW_R, start: GOLD_START },
        { g: blue, base: STAR_AT, r: STAR_GLOW_R, start: BLUE_START }
      ];
      bodies.forEach((b, i) => {
        const st = smootherstep(intro, b.start, b.start + 1.05);
        const gl0 = bodyGlow[i];
        let d = 0;
        if (hoverActive) {
          contentPx(b.base[0] + b.g.x, b.base[1] + b.g.y, 1.1, tmp);
          const rpx = b.r * v.k * tmp[2];
          const ox = (lx - tmp[0]) / Math.max(rpx, 1);
          const oy = -(ly - tmp[1]) / Math.max(rpx, 1);
          d = 1 - smoothstep(Math.hypot(ox, oy), 0.35, 1);
          if (d > 0) {
            gl0.x = lerp(gl0.x, ox, c14);
            gl0.y = lerp(gl0.y, oy, c14);
          }
        }
        const nz = lerp(gl0.z, d * st, c14);
        if (Math.abs(nz - gl0.z) > 1e-4) busyFlag = true;
        gl0.z = Math.abs(nz - d * st) < 1e-4 ? d * st : nz;
      });
      const disp = dispersion(s2);
      const bunching = clamp(num(s2.adv.bunching, 0.08), 0, 0.98);
      const tk = 12 * scrollE * (2 - scrollE);
      const goldBody = stepBodyStroke(gold, SUN_AT, SUN_Z);
      const blueBody = stepBodyStroke(blue, STAR_AT, 0.5);
      const strokeNow = orbit.age < 1 || !stroke || !stroke.dx && !stroke.dy || hoverAmt <= 0 ? null : stroke;
      const gatherOn = gatherG > 2e-3 && orbit.age >= 1;
      const reach = GATHER_REACH * v.S;
      for (const p of paths) {
        const i = p.speed;
        p.motionOffset += zf * i * FLOW_SPEED;
        p.travel = ((p.travel + zf * Math.abs(i)) % 1 + 1) % 1;
        const f = tk * i * FLOW_SPEED;
        const m = p.motionOffset + f;
        const guide = p.idx < 2 ? gold : blue;
        const other = orbit.age < 1 ? null : p.idx < 2 ? blueBody : goldBody;
        const endW = endWidthOf(p);
        for (const L of [p.stars, p.dust]) {
          if (!L) continue;
          updateLayer(L, {
            m,
            disp,
            endW,
            bunching,
            guide,
            stroke: strokeNow,
            hoverAmt,
            other,
            gather: gatherOn,
            reach,
            dt: z
          });
          if (L.moving || L.upload) busyFlag = true;
        }
      }
      if (stroke) {
        stroke.dx = 0;
        stroke.dy = 0;
      }
      spAlive = 0;
      const dragF = Math.exp(-1.4 * dt);
      for (let i = 0; i < MAX_SPARKS; i++) {
        if (spAge[i] >= spLife[i]) continue;
        spAge[i] += dt;
        if (spInfall[i]) {
          const f = Math.min(1, spAge[i] / spLife[i]);
          const r = spR0[i] * Math.pow(1 - f, 1.5);
          spTheta[i] += spOmega[i] * dt * (1 + 3 * f);
          spX[i] = gatherX + Math.cos(spTheta[i]) * r;
          spY[i] = gatherY + Math.sin(spTheta[i]) * r;
        } else {
          spX[i] += spVX[i] * dt;
          spY[i] += spVY[i] * dt;
          spVX[i] *= dragF;
          spVY[i] *= dragF;
        }
        if (spAge[i] < spLife[i]) spAlive++;
      }
      if (spAlive) busyFlag = true;
      const mRate = reduced || s2.speed <= 0 ? 0 : clamp(num(s2.look.meteors, 3), 0, 10);
      if (mRate > 0 && firstDraw && intro > BODIES_LIVE) {
        meteorWait -= dt;
        if (meteorWait <= 0 && meteors.length < MAX_METEORS) {
          const lambda = mRate / 30;
          meteorWait = -Math.log(1 - rnd()) / lambda + 0.6;
          const ang = (18 + 20 * rnd()) * Math.PI / 180;
          const dir = rnd() < 0.5 ? -1 : 1;
          meteors.push({
            x: W * (0.12 + 0.76 * rnd()),
            y: H * (0.04 + 0.5 * rnd()),
            dx: Math.cos(ang) * dir,
            dy: Math.sin(ang),
            speed: (0.9 + 0.6 * rnd()) * v.S * (s2.speed / 5) ** 0.5,
            len: (0.1 + 0.08 * rnd()) * v.S,
            life: 0.55 + 0.4 * rnd(),
            age: 0,
            bright: 1.4 + 1.6 * rnd()
          });
        }
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        meteors[i].age += dt;
        if (meteors[i].age > meteors[i].life) meteors.splice(i, 1);
      }
      if (meteors.length) busyFlag = true;
      const live = intro >= BODIES_LIVE && bool(it.drag, true) && !reduced;
      placeHandle(sunHandle, gold, SUN_AT, SUN_Z, live);
      placeHandle(starHandle, blue, STAR_AT, 0.5, live);
    };
    const handleState = /* @__PURE__ */ new WeakMap();
    const placeHandle = (el, g, base, zz, live) => {
      contentPx(base[0] + g.x, base[1] + g.y, zz, tmp);
      const r = Math.max(22, 0.0225 * view.S * REF_ASPECT * (view.k / view.skyK));
      const key = `${Math.round(tmp[0] * 2)}|${Math.round(tmp[1] * 2)}|${Math.round(r)}|${live}`;
      if (handleState.get(el) === key) return;
      handleState.set(el, key);
      el.style.width = `${2 * r}px`;
      el.style.height = `${2 * r}px`;
      el.style.transform = `translate(${tmp[0] - r}px, ${tmp[1] - r}px)`;
      el.style.pointerEvents = live ? "auto" : "none";
    };
    const stepBodyStroke = (g, base, zz) => {
      if (g.x === g.px && g.y === g.py) return null;
      contentPx(base[0] + g.x, base[1] + g.y, zz, tmp);
      const x = tmp[0];
      const y = tmp[1];
      contentPx(base[0] + g.px, base[1] + g.py, zz, tmp);
      return { x, y, dx: x - tmp[0], dy: y - tmp[1] };
    };
    const endWidthOf = (p) => {
      if (p.def.endWidth === void 0) return 1;
      const fr = clamp((intro - BLUE_START - REVEAL_SPAN) / REVEAL_SPAN, 0, 1);
      return lerp(p.def.endWidth, 0.55, smoothstep(fr, 0, 1));
    };
    const updateLayer = (L, c) => {
      const recompute = !!(c.stroke || c.other || c.gather || pulses.length);
      if (!recompute && !L.moving) {
        L.upload = false;
        return;
      }
      const v = view;
      const sm = v.sMul;
      const st = L.st;
      const star = L.star;
      const dust = L.dust;
      const g = c.guide;
      let anyMoving = false;
      const strokeR = 190 * sm;
      const otherL = 0.23 * v.S;
      const kick = 480 * sm;
      const rMax = PULSE_SPEED * v.S * PULSE_LIFE;
      for (let i = 0; i < L.n; i++) {
        const n = star ? star.scale[i] : dust.scale[i];
        if (recompute) {
          let x;
          let y;
          let zz;
          let p;
          if (star) {
            const e = clamp(0.34 * n + 0.8 * star.depth[i], 0, 1);
            const a = !star.hero[i] ? 0.42 + 1.65 * e : 1;
            p = bunch(star.op[i] + c.m * a, c.bunching);
            const h = star.pathData;
            const r = p * 511;
            const o = 4 * Math.min(Math.floor(r), 510);
            const fr = r - o / 4;
            const f0 = h[o];
            const m0 = h[o + 1];
            const gx = h[o + 4] - f0;
            const vy2 = h[o + 5] - m0;
            const xo = star.across[i] * fanOut(p, c.disp, c.endW) / (Math.hypot(gx, vy2) || 1);
            x = f0 + gx * fr - vy2 * xo;
            y = m0 + vy2 * fr + gx * xo;
            zz = star.z[i];
          } else {
            const d = dust;
            p = d.op[i];
            const e = fanOut(p, c.disp, c.endW) - 1;
            x = d.px[i] + d.tox[i] * e;
            y = d.py[i] + d.toy[i] * e;
            zz = d.pz[i];
          }
          const e3 = p * p * p;
          const t3 = 3 * p * p * (1 - p);
          x += g.x * e3 + g.bx * t3;
          y += g.y * e3 + g.by * t3;
          contentPx(x, y, zz, tmp);
          L.sx[i] = tmp[0];
          L.sy[i] = tmp[1];
          L.ss[i] = 0.38 / Math.sqrt(Math.max(0.3, n));
        }
        const q = i * 4;
        let px = st[q];
        let py = st[q + 1];
        let vx = st[q + 2];
        let vy = st[q + 3];
        const dt = c.dt;
        if (dt > 0) {
          if (px || py || vx || vy) {
            const nn = clamp((2 * n - 1) / 13, 0, 1);
            const s2 = 2.3 / Math.sqrt(0.65 + 1.75 * nn * nn * (3 - 2 * nn));
            const l = Math.exp(-s2 * dt);
            const o = Math.exp(-dt);
            const cc = (o - l) / (s2 - 1);
            px = px * o + vx * cc;
            py = py * o + vy * cc;
            vx *= l;
            vy *= l;
          }
          const sx = L.sx[i];
          const sy = L.sy[i];
          const scl = L.ss[i];
          const R = c.stroke;
          if (R) {
            const d = Math.max(0, 1 - Math.hypot(sx + px - R.x, sy + py - R.y) / strokeR) ** 2;
            vx += R.dx * d * 8 * scl * c.hoverAmt;
            vy += R.dy * d * 8 * scl * c.hoverAmt;
          }
          const B = c.other;
          if (B) {
            const e = Math.hypot(B.dx, B.dy);
            const t = sx + px - B.x;
            const a = sy + py - B.y;
            const o = clamp(-(t * B.dx + a * B.dy) / Math.max(e * e, 1e-3), 0, 1);
            const ii = t + o * B.dx;
            const nn = a + o * B.dy;
            const ss = Math.hypot(ii, nn);
            const u = 13 * Math.min(e, 0.5 * otherL) * scl * Math.max(0, 1 - ss / otherL) ** 2;
            vx += u * (ii / Math.max(ss, 1) + 0.6 * B.dx / Math.max(e, 1));
            vy += u * (nn / Math.max(ss, 1) + 0.6 * B.dy / Math.max(e, 1));
          }
          if (c.gather) {
            const rd = Math.hypot(gatherX - sx, gatherY - sy);
            if (rd < c.reach) {
              const w = (1 - rd / c.reach) ** 2 * gatherG;
              const dx = gatherX - (sx + px);
              const dy = gatherY - (sy + py);
              vx += (dx * 14 - dy * 6) * w * dt;
              vy += (dy * 14 + dx * 6) * w * dt;
            }
          }
          for (const pl of pulses) {
            const r1 = pl.age * PULSE_SPEED * v.S;
            const dx = sx - pl.x;
            const dy = sy - pl.y;
            const d = Math.hypot(dx, dy);
            if (d > pl.r0 && d <= r1) {
              const k = kick * pl.amp * Math.pow(Math.max(0, 1 - r1 / rMax), 1.2) * scl * 2.2;
              vx += dx / Math.max(d, 1) * k;
              vy += dy / Math.max(d, 1) * k;
            }
          }
        }
        if (Math.abs(px) + Math.abs(py) + Math.abs(vx) + Math.abs(vy) < 0.015) px = py = vx = vy = 0;
        else anyMoving = true;
        st[q] = px;
        st[q + 1] = py;
        st[q + 2] = vx;
        st[q + 3] = vy;
        L.out[i * 2] = px;
        L.out[i * 2 + 1] = py;
      }
      L.upload = true;
      L.moving = anyMoving;
    };
    const ringBuf = new Float32Array(16);
    const ringColBuf = new Float32Array(16);
    const pulseBuf = new Float32Array(16);
    const tailBuf = new Float32Array(8);
    const tailBuf2 = new Float32Array(8);
    const cur = [0, 0, 0];
    const draw = () => {
      if (!gl || !ready || lost) return;
      const s2 = settingsRef.current;
      ensurePaths();
      ensureSky();
      ensureTargets();
      if (!scene || !lum || downs.length < BLOOM_LEVELS) return;
      const p = progs;
      const v = view;
      const pr = v.pr;
      const it = s2.interaction;
      const adv = s2.adv;
      const sizeMul = clamp(num(s2.starSize, 100), 10, 400) / 100;
      const contentScale = v.k / v.skyK;
      const sunRgb = resolveRgb(root, s2.colors.sun || DEFAULT_COLORS.sun);
      const starRgb = resolveRgb(root, s2.colors.star || DEFAULT_COLORS.star);
      const sunLin = lin(sunRgb);
      const starLin = lin(starRgb);
      const disp = dispersion(s2);
      const reveal = smootherstep(intro, GOLD_START, GOLD_START + 1.05);
      const blueReveal = smootherstep(intro - BLUE_START, 0, 1.05);
      const tW = 1 - smoothstep(orbit.age, 0, 0.03) + smoothstep(orbit.age, 0.97, 1);
      for (let i = 0; i < 4; i++) {
        const pl = pulses[i];
        if (pl) {
          pulseBuf[i * 4] = pl.x;
          pulseBuf[i * 4 + 1] = pl.y;
          pulseBuf[i * 4 + 2] = pl.age * PULSE_SPEED * v.S;
          pulseBuf[i * 4 + 3] = pl.amp * Math.pow(1 - pl.age / PULSE_LIFE, 1.5);
        } else pulseBuf[i * 4 + 3] = 0;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb);
      gl.viewport(0, 0, scene.w, scene.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      if (skyVao && skyTotal) {
        const sp = p.sky;
        gl.useProgram(sp.p);
        setTransform(sp);
        u1(sp, "uRestCount", skyRest);
        for (let i = 0; i < 4; i++) {
          const a = stage(GOLD_TAIL[i * 2], GOLD_TAIL[i * 2 + 1]);
          const b = stage(BLUE_TAIL[i * 2], BLUE_TAIL[i * 2 + 1]);
          tailBuf[i * 2] = a[0];
          tailBuf[i * 2 + 1] = a[1];
          tailBuf2[i * 2] = b[0];
          tailBuf2[i * 2 + 1] = b[1];
        }
        uv2(sp, "uGoldTail", tailBuf);
        uv2(sp, "uBlueTail", tailBuf2);
        u1(sp, "uGlint", blueReveal);
        u2(sp, "uBlueTip", blue.x, blue.y);
        u1(sp, "uSpread", scrollE * (2 - scrollE));
        const hm = clamp(num(it.hover, 5), 0, 10) / 5;
        u3(sp, "uHover", ptrLX, ptrLY, hoverZ * hm);
        u1(sp, "uS", v.S);
        u1(sp, "uScale", v.sMul * pr);
        u1(sp, "uContentScale", contentScale);
        u1(sp, "uMaxFlareSize", 28 * pr);
        u1(sp, "uSizeMul", sizeMul);
        u1(sp, "uTwinkle", clamp(num(s2.look.twinkle, 5), 0, 10) / 10 * 0.6);
        u1(sp, "uTime", flowClock);
        uv4(sp, "uPulse", pulseBuf);
        u4(sp, "uGather", gatherX, gatherY, orbit.age >= 1 ? gatherG : 0, 0.42 * v.S);
        gl.bindVertexArray(skyVao);
        gl.drawArrays(gl.POINTS, 0, orbit.age < 1 ? skyTotal : skyRest);
      }
      const fadeOf = (idx) => clamp((intro - (idx < 2 ? GOLD_START : BLUE_START)) / REVEAL_SPAN, 0, 1);
      const followup = clamp((intro - BLUE_START - REVEAL_SPAN) / REVEAL_SPAN, 0, 1);
      const tk = 12 * scrollE * (2 - scrollE);
      const contentPr = pr * v.sMul * contentScale;
      {
        const sp = p.star;
        gl.useProgram(sp.p);
        setTransform(sp);
        u1(sp, "uTrailDispersion", disp);
        u1(sp, "uMinPointSize", MIN_POINT * pr);
        u1(sp, "uIntensity", STAR_INTENSITY);
        u1(sp, "uDensityFalloff", clamp(num(adv.bunching, 0.08), 0, 0.98));
        u1(sp, "uFreeFlow", reduced ? 0 : 1);
        u1(sp, "uPixelRatio", contentPr);
        u1(sp, "uSizeFalloff", clamp(num(adv.taper, 0.12), 0, 1));
        u1(sp, "uSizeMul", sizeMul);
        u1(sp, "uFollowupReveal", followup);
        u1(sp, "uTime", flowClock);
        u1(sp, "uTwinkleSpeed", TWINKLE_SPEED);
        u1(sp, "uCrossFlares", 1);
        u1(sp, "uS", v.S);
        uv4(sp, "uPulse", pulseBuf);
        gl.activeTexture(gl.TEXTURE0);
        for (const path of paths) {
          const L = path.stars;
          if (!L.gl) continue;
          const gd = path.idx < 2 ? gold : blue;
          u4(sp, "uGuide", gd.x, gd.y, gd.bx, gd.by);
          u1(sp, "uEndWidth", endWidthOf(path));
          u1(sp, "uPathOffset", path.motionOffset + tk * path.speed * FLOW_SPEED);
          u1(sp, "uPathSpeed", path.speed);
          u1(sp, "uInitialCount", L.star.initial);
          u1(sp, "uFadeProgress", fadeOf(path.idx));
          gl.bindTexture(gl.TEXTURE_2D, path.tex);
          gl.bindVertexArray(L.gl.vao);
          if (L.upload) {
            gl.bindBuffer(gl.ARRAY_BUFFER, L.gl.hover);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, L.out);
          }
          gl.drawArrays(gl.POINTS, 0, L.n);
        }
      }
      {
        const sp = p.dust;
        gl.useProgram(sp.p);
        setTransform(sp);
        u1(sp, "uTrailDispersion", disp);
        u1(sp, "uMinPointSize", MIN_POINT * pr);
        u1(sp, "uDriftDistance", 0.16);
        u1(sp, "uDriftSpeed", reduced ? 0 : DUST_DRIFT);
        u1(sp, "uIntensity", DUST_INTENSITY);
        u1(sp, "uPixelRatio", contentPr);
        u1(sp, "uSizeMul", sizeMul);
        u1(sp, "uTrailLength", 0.18);
        u1(sp, "uTime", flowClock);
        u1(sp, "uS", v.S);
        uv4(sp, "uPulse", pulseBuf);
        for (const path of paths) {
          const L = path.dust;
          if (!L || !L.gl) continue;
          const gd = path.idx < 2 ? gold : blue;
          const i = path.speed;
          const g = ((path.travel + Math.abs(tk * i * FLOW_SPEED)) % 1 + 1) % 1;
          u4(sp, "uGuide", gd.x, gd.y, gd.bx, gd.by);
          u1(sp, "uEndWidth", endWidthOf(path));
          u1(sp, "uFadeProgress", fadeOf(path.idx));
          u1(sp, "uHeadProgress", i < 0 ? 1 - g : g);
          u1(sp, "uDirection", i < 0 ? -1 : 1);
          u1(sp, "uLightReach", DUST_REACH * (path.def.strong ? 1.15 : 1));
          u1(sp, "uStarBrightness", path.def.strong ? 1 : 0.62);
          gl.bindVertexArray(L.gl.vao);
          if (L.upload) {
            gl.bindBuffer(gl.ARRAY_BUFFER, L.gl.hover);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, L.out);
          }
          gl.drawArrays(gl.POINTS, 0, L.n);
        }
      }
      if (meteors.length) {
        const mp = p.meteor;
        gl.useProgram(mp.p);
        gl.blendFunc(gl.ONE, gl.ONE);
        u2(mp, "uFrame", W, H);
        const mc = [lerp(starLin[0], 1, 0.75), lerp(starLin[1], 1, 0.75), lerp(starLin[2], 1, 0.75)];
        u3(mp, "uColor", mc[0], mc[1], mc[2]);
        gl.bindVertexArray(quadVao);
        for (const m of meteors) {
          const a = m.age / m.life;
          const fade2 = smoothstep(a, 0, 0.12) * (1 - smoothstep(a, 0.6, 1));
          const hx = m.x + m.dx * m.speed * m.age;
          const hy = m.y + m.dy * m.speed * m.age;
          const len = Math.min(m.len, m.speed * m.age + 1);
          const sm = Math.max(v.sMul, 0.4);
          const hr = 2 * sm;
          const wv = 0.9 * sm;
          const half = len / 2 + 2 * hr;
          const across = 4 * hr;
          u2(mp, "uCenter", hx - m.dx * len / 2, hy - m.dy * len / 2);
          u2(mp, "uAxisX", m.dx * half, m.dy * half);
          u2(mp, "uAxisY", -m.dy * across, m.dx * across);
          u2(mp, "uUv", half, across);
          u2(mp, "uUvOff", -len / 2, 0);
          u4(mp, "uStreak", len, wv, hr, m.bright * fade2);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      }
      const sunW = bodyWorld(gold);
      contentPx(sunW[0], sunW[1], SUN_Z, cur);
      const sunPx = SUN_R * v.k * cur[2];
      const sunCx = cur[0];
      const sunCy = cur[1];
      const white = clamp(num(adv.sunHeat, 0.12), 0, 1);
      const showSun = false;
      gl.bindVertexArray(quadVao);
      if (showSun) {
        const sp = p.sun;
        gl.useProgram(sp.p);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        const m = (sunPx + 1.5) / Math.max(sunPx, 1e-3);
        u2(sp, "uFrame", W, H);
        u2(sp, "uCenter", sunCx, sunCy);
        u2(sp, "uAxisX", sunPx * m, 0);
        u2(sp, "uAxisY", 0, -sunPx * m);
        u2(sp, "uUv", m, m);
        u2(sp, "uUvOff", 0, 0);
        u1(sp, "uRevealBrightness", reveal);
        u1(sp, "uWhiteHeat", white);
        u3(sp, "uColor", sunLin[0], sunLin[1], sunLin[2]);
        u1(sp, "uBloomScale", SUN_BLOOM);
        u3(sp, "uSurfaceDrift", 0.12 * sunClock, 0.072 * sunClock, -0.096 * sunClock);
        u1(sp, "uRadiusPx", sunPx * pr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (showSun) {
        const cp2 = p.corona;
        gl.useProgram(cp2.p);
        gl.blendFunc(gl.ONE, gl.ONE);
        u2(cp2, "uFrame", W, H);
        u2(cp2, "uCenter", sunCx, sunCy);
        u2(cp2, "uAxisX", sunPx * 7, 0);
        u2(cp2, "uAxisY", 0, -sunPx * 7);
        u2(cp2, "uUv", 7, 7);
        u2(cp2, "uUvOff", 0, 0);
        u1(cp2, "uRevealBrightness", reveal);
        u1(cp2, "uWhiteHeat", white);
        u3(cp2, "uColor", sunLin[0], sunLin[1], sunLin[2]);
        u1(cp2, "uBloomScale", SUN_BLOOM);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      {
        const gp = p.glow;
        gl.useProgram(gp.p);
        u2(gp, "uFrame", W, H);
        u2(gp, "uUvOff", 0, 0);
        u2(gp, "uUv", 1, 1);
        const list = [
          { g: blue, base: STAR_AT, r: STAR_GLOW_R, col: starLin, star: 1, b: bodyGlow[1] }
        ];
        for (const it2 of list) {
          if (it2.b.z <= 1e-4) continue;
          contentPx(it2.base[0] + it2.g.x, it2.base[1] + it2.g.y, 1.1, cur);
          const rp = it2.r * v.k * cur[2];
          u2(gp, "uCenter", cur[0], cur[1]);
          u2(gp, "uAxisX", rp, 0);
          u2(gp, "uAxisY", 0, -rp);
          u3(gp, "uBodyHover", it2.b.x, it2.b.y, it2.b.z);
          u3(gp, "uTint", it2.col[0], it2.col[1], it2.col[2]);
          u1(gp, "uStar", it2.star);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        const cg = orbit.age >= 1 ? Math.max(gatherG, coreFlash) : 0;
        if (cg > 2e-3) {
          const rp = (0.04 + 0.12 * cg) * v.S;
          u2(gp, "uCenter", gatherX, gatherY);
          u2(gp, "uAxisX", rp, 0);
          u2(gp, "uAxisY", 0, -rp);
          u3(gp, "uBodyHover", 0, 0, Math.min(1.4, 1.1 * gatherG + 0.5 * coreFlash));
          u3(gp, "uTint", coreCol[0], coreCol[1], coreCol[2]);
          u1(gp, "uStar", 0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      sparkCount = 0;
      for (let i = 0; i < MAX_SPARKS; i++) {
        if (spAge[i] >= spLife[i]) continue;
        const a = spAge[i] / spLife[i];
        const alpha = spInfall[i] ? smoothstep(spAge[i], 0, 0.15) * (1 - smoothstep(a, 0.85, 1)) : smoothstep(spAge[i], 0, 0.05) * (1 - smoothstep(a, 0.45, 1));
        if (alpha <= 0) continue;
        const o = sparkCount * 8;
        sparkData[o] = spX[i];
        sparkData[o + 1] = spY[i];
        sparkData[o + 2] = spSize[i] * sizeMul;
        sparkData[o + 3] = spBright[i] * (spInfall[i] ? 1 + 1.4 * a : 0.86 + 0.14 * Math.sin(spAge[i] * 9 + i));
        sparkData[o + 4] = spCol[i * 3];
        sparkData[o + 5] = spCol[i * 3 + 1];
        sparkData[o + 6] = spCol[i * 3 + 2];
        sparkData[o + 7] = alpha;
        sparkCount++;
      }
      const coreG = orbit.age >= 1 ? Math.max(gatherG, coreFlash) : 0;
      if (coreG > 2e-3) {
        const o = sparkCount * 8;
        sparkData[o] = gatherX;
        sparkData[o + 1] = gatherY;
        sparkData[o + 2] = (6 + 20 * coreG) * Math.max(v.sMul, 0.45);
        sparkData[o + 3] = 1.5 + 3.5 * coreG + 3 * coreFlash;
        sparkData[o + 4] = coreCol[0];
        sparkData[o + 5] = coreCol[1];
        sparkData[o + 6] = coreCol[2];
        sparkData[o + 7] = Math.min(1, coreG * 2);
        sparkCount++;
      }
      if (sparkCount && sparkVao && sparkBuf) {
        const sp = p.spark;
        gl.useProgram(sp.p);
        u2(sp, "uFrame", W, H);
        u1(sp, "uPr", pr);
        gl.bindVertexArray(sparkVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkData, 0, sparkCount * 8);
        gl.drawArrays(gl.POINTS, 0, sparkCount);
      }
      gl.disable(gl.BLEND);
      const fsTri = () => {
        gl.bindVertexArray(quadVao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      {
        const lp = p.lum;
        gl.useProgram(lp.p);
        gl.bindFramebuffer(gl.FRAMEBUFFER, lum.fb);
        gl.viewport(0, 0, lum.w, lum.h);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, scene.tex);
        u1(lp, "uThreshold", clamp(num(adv.threshold, 0.62), 0, 4));
        u1(lp, "uSmoothing", clamp(num(adv.smoothing, 0.18), 0, 2));
        fsTri();
        const dp = p.down;
        gl.useProgram(dp.p);
        let src = lum;
        for (const d of downs) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, d.fb);
          gl.viewport(0, 0, d.w, d.h);
          gl.bindTexture(gl.TEXTURE_2D, src.tex);
          u2(dp, "uTexel", 1 / src.w, 1 / src.h);
          fsTri();
          src = d;
        }
        const up = p.up;
        gl.useProgram(up.p);
        u1(up, "uRadius", clamp(num(adv.bloomRadius, 0.72), 0, 1));
        for (let t = ups.length - 1; t >= 0; t--) {
          const target = ups[t];
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
          gl.viewport(0, 0, target.w, target.h);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, src.tex);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, downs[t].tex);
          u2(up, "uTexel", 1 / src.w, 1 / src.h);
          fsTri();
          src = target;
        }
      }
      const bloomI = BLOOM_INTENSITY * clamp(num(s2.look.glow, 5), 0, 10) / 5;
      const streak = STREAK_LENGTH;
      const flareScale = Math.min(FLARE_SCALE, FLARE_MAX_RADIUS / (REF_H * streak)) * (clamp(num(adv.flareSize, 100), 10, 400) / 100);
      const desktop = smoothstep(v.S * REF_ASPECT * contentScale, 768, 1024);
      const lensI = LENS_INTENSITY * clamp(num(s2.look.flares, 5), 0, 10) / 5 * LENS_SECONDARY;
      const Sc = v.S * contentScale;
      const fp = p.flare;
      const g2 = gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb);
      gl.viewport(0, 0, scene.w, scene.h);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(fp.p);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, ups[0].tex);
      u2(fp, "uFrame", W, H);
      u1(fp, "uBloomI", bloomI);
      u2(fp, "uBuf", canvas.width, canvas.height);
      u1(fp, "uStreakLength", streak);
      u2(fp, "uUvOff", 0, 0);
      gl.bindVertexArray(quadVao);
      const addFlare = (x, y, srcScale, vis, col, osc) => {
        if (vis <= 1e-3 || lensI <= 0) return;
        const mainStar = smoothstep(srcScale, 1, 2);
        const fs = flareScale * srcScale * (1 + 0.12 * mainStar * desktop);
        const ray = Math.max(streak, 1e-3) * (1 + 0.18 * mainStar);
        const swing = 1 + Math.abs(osc) * (1 + 1.4 * mainStar);
        const needle = ray * swing;
        const diag = ray * (1 + 0.25 * mainStar) * swing * 0.68;
        const ext = Math.max(needle, diag, 0.07) * 1.02;
        const half = ext * fs * Sc;
        u2(fp, "uCenter", x, y);
        u2(fp, "uAxisX", half, 0);
        u2(fp, "uAxisY", 0, -half);
        u2(fp, "uUv", ext, ext);
        u3(fp, "uTint", col[0], col[1], col[2]);
        u4(fp, "uInfo", srcScale, vis * lensI, 1 / (Sc * pr * fs), diag * 1.02);
        u1(fp, "uOsc", osc);
        g2.drawArrays(g2.TRIANGLE_STRIP, 0, 4);
      };
      const bunching = clamp(num(adv.bunching, 0.08), 0, 0.98);
      const taper = clamp(num(adv.taper, 0.12), 0, 1);
      const sunWorld = bodyWorld(gold);
      const occluded = (x, y, zz) => {
        const dx = x - sunWorld[0];
        const dy = y - sunWorld[1];
        const d2 = dx * dx + dy * dy;
        return false;
        if (d2 >= SUN_R * SUN_R) return false;
        return SUN_Z + Math.sqrt(SUN_R * SUN_R - d2) > zz + 1e-4;
      };
      const edgeVis = (x, y) => {
        const nx = Math.abs(x / W * 2 - 1);
        const ny = Math.abs(y / H * 2 - 1);
        return 1 - smoothstep(Math.max(nx, ny), 0.88, 1.08);
      };
      for (const path of paths) {
        const sd = path.stars.star;
        if (!sd) continue;
        const i = path.speed;
        const gd = path.idx < 2 ? gold : blue;
        const m = path.motionOffset + tk * i * FLOW_SPEED;
        const r = bunch(((sd.flare.progress + m) % 1 + 1) % 1, bunching);
        path.curve.pointAt(r, cur);
        let x = cur[0];
        let y = cur[1];
        let zz = cur[2];
        x += r * r * r * gd.x + 3 * r * r * (1 - r) * gd.bx;
        y += r * r * r * gd.y + 3 * r * r * (1 - r) * gd.by;
        path.curve.tangentAt(r, cur);
        const tl = Math.hypot(cur[0], cur[1]) || 1;
        const ax = -cur[1] / tl;
        const ay = cur[0] / tl;
        const n = fanOut(r, disp, endWidthOf(path));
        x += ax * sd.flare.across * n;
        y += ay * sd.flare.across * n;
        zz += sd.flare.depth * n;
        const sc = headFade(r) * sizeTaper(r, taper);
        const hh = 0.54 * (i > 0 ? sd.flare.progress : 1 - sd.flare.progress) + 0.2 * sd.flare.loop;
        const f = smoothstep(fadeOf(path.idx), hh, hh + 0.26);
        const scale2 = sc * f * tW;
        contentPx(x, y, zz, cur);
        const vis = clamp(scale2, 0, 1) * (occluded(x, y, zz) ? 0 : 1) * edgeVis(cur[0], cur[1]);
        addFlare(cur[0], cur[1], 1, vis, path.flareColor, 0);
      }
      {
        const x = STAR_AT[0] + blue.x;
        const y = STAR_AT[1] + blue.y;
        contentPx(x, y, 0.5, cur);
        const vis = clamp(blueReveal, 0, 1) * (occluded(x, y, 0.5) ? 0 : 1) * edgeVis(cur[0], cur[1]);
        addFlare(cur[0], cur[1], STAR_FLARE_SCALE, vis, starLin, reduced ? 0 : 0.1 * Math.sin(flowClock * Math.PI / 2));
      }
      {
        const coreG2 = orbit.age >= 1 ? Math.max(gatherG, coreFlash * 0.8) : 0;
        if (coreG2 > 2e-3)
          addFlare(gatherX, gatherY, 0.4 + 2 * coreG2, Math.min(1, coreG2 * 1.6), coreCol, reduced ? 0 : 0.06 * Math.sin(flowClock * 5 + coreG2 * 9));
      }
      gl.disable(gl.BLEND);
      const cp = p.comp;
      gl.useProgram(cp.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scene.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, ups[0].tex);
      u1(cp, "uBloomI", bloomI);
      u2(cp, "uBuf", canvas.width, canvas.height);
      u1(cp, "uPr", pr);
      u1(cp, "uS", Sc);
      u1(cp, "uFrameH", H);
      u1(cp, "uExposure", clamp(num(adv.exposure, 1), 0.05, 8));
      const bg = resolveRgb(root, s2.background || DEFAULT_BACKGROUND);
      u3(cp, "uBg", bg[0], bg[1], bg[2]);
      const hz = resolveRgb(root, s2.colors.horizon || DEFAULT_COLORS.horizon);
      u3(cp, "uHorizon", hz[0], hz[1], hz[2]);
      u1(cp, "uHorizonA", HORIZON_ALPHA);
      let ringN = 0;
      for (const pl of pulses) {
        if (ringN >= 4) break;
        const a = pl.age / PULSE_LIFE;
        const o = ringN * 4;
        ringBuf[o] = pl.x;
        ringBuf[o + 1] = pl.y;
        ringBuf[o + 2] = pl.age * PULSE_SPEED * v.S;
        ringBuf[o + 3] = 0.2 * pl.amp * Math.pow(1 - a, 3.5) * smoothstep(pl.age, 0, 0.05);
        ringColBuf[o] = pl.col[0];
        ringColBuf[o + 1] = pl.col[1];
        ringColBuf[o + 2] = pl.col[2];
        ringColBuf[o + 3] = pl.seed;
        ringN++;
      }
      uv4(cp, "uRing", ringBuf);
      uv4(cp, "uRingCol", ringColBuf);
      ui(cp, "uRingN", ringN);
      fsTri();
      gl.bindVertexArray(null);
      if (!revealed) {
        revealed = true;
        canvas.style.visibility = "visible";
        const animate = bool(s2.entrance.animate, true) && !reduced;
        canvas.style.transition = animate ? "opacity 0.72s ease-out" : "none";
        requestAnimationFrame(() => {
          canvas.style.opacity = "1";
        });
      }
      firstDraw = true;
    };
    const tick = (now) => {
      raf = 0;
      if (disposed || lost || failed || !visible || !onScreen || !W || !H) return;
      if (!ready) {
        if (!linkDone()) {
          raf = requestAnimationFrame(tick);
          return;
        }
        if (!finishSetup()) {
          root.dataset.webgl = "unavailable";
          return;
        }
        lastTick = 0;
      }
      const s2 = settingsRef.current;
      const drifting = flowRate(s2) > 0;
      const active = busyFlag || dirty || !firstDraw;
      if (!active && !drifting) return;
      const fast = active || s2.speed >= 3;
      const iv = fast ? 1e3 / 60 : 1e3 / 30;
      raf = requestAnimationFrame(tick);
      if (lastTick && now < nextDue - 1.5) return;
      nextDue = lastTick && now - nextDue < iv ? nextDue + iv : now + iv;
      const dt = lastTick ? clamp((now - lastTick) / 1e3, 0, 0.1) : 1 / 60;
      const frameMs = lastTick ? now - lastTick : iv;
      lastTick = now;
      rectStale = true;
      step(dt);
      draw();
      dirty = false;
      if (fast && !ladderCooldown) {
        if (frameMs > iv * 1.6) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (frameMs < iv * 1.15) fastFrames++;
        else fastFrames = 0;
        if (slowFrames > 30 && ladder > 0.62) {
          slowFrames = 0;
          fastFrames = 0;
          ladder = Math.max(0.6, ladder * 0.86);
          ladderCooldown = 120;
          resizeBuffer();
        } else if (fastFrames > 300 && ladder < 1) {
          fastFrames = 0;
          ladder = Math.min(1, ladder / 0.86);
          ladderCooldown = 120;
          resizeBuffer();
        }
      } else if (ladderCooldown) ladderCooldown--;
    };
    const wake = () => {
      dirty = true;
      if (!raf && !disposed) {
        lastTick = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    wakeRef.current = () => {
      introWait = introWait < 0 ? -1 : introWait;
      resizeBuffer();
      wake();
    };
    const onMove = (e) => {
      if (!e.isPrimary && !drag) return;
      ptrCX = e.clientX;
      ptrCY = e.clientY;
      ptrIn = true;
      ptrMouse = e.pointerType === "mouse";
      ptrButtons = e.buttons;
      if (Math.abs(e.clientX - lastCX) + Math.abs(e.clientY - lastCY) < 0.01 && !drag) return;
      lastCX = e.clientX;
      lastCY = e.clientY;
      ptrMoved = true;
      wake();
    };
    let lastCX = NaN;
    let lastCY = NaN;
    const onLeave = () => {
      ptrIn = false;
      stroke = null;
      lastLX = NaN;
      lastLY = NaN;
      wake();
    };
    const onDown = (e) => {
      if (!e.isPrimary || e.button !== 0 || !ready) return;
      ptrCX = e.clientX;
      ptrCY = e.clientY;
      ptrIn = true;
      ptrMouse = e.pointerType === "mouse";
      ptrButtons = e.buttons;
      ptrMoved = true;
      rectStale = true;
      const s2 = settingsRef.current;
      const mode = s2.interaction.press ?? "gather";
      if (mode !== "off" && !reduced && orbit.age >= 1) {
        press = { id: e.pointerId, t: performance.now() };
        infallDir = rnd() < 0.5 ? -1 : 1;
        infallAcc = 0;
        const [lx, ly] = toLayout(e.clientX, e.clientY);
        gatherX = lx;
        gatherY = ly;
        ptrLX = lx;
        ptrLY = ly;
        try {
          root.setPointerCapture(e.pointerId);
        } catch {
        }
      }
      wake();
    };
    const endPress = (e, cancelled) => {
      if (!press || press.id !== e.pointerId) return;
      const s2 = settingsRef.current;
      const mode = s2.interaction.press ?? "gather";
      if (!cancelled && mode !== "off" && !reduced) {
        const [lx, ly] = toLayout(e.clientX, e.clientY);
        const g = mode === "gather" ? gatherG : 0;
        const amp = 0.4 + 0.9 * g;
        const bias = warmBiasAt(lx, ly);
        const col = nearColor(s2, bias);
        if (pulses.length >= MAX_PULSES) pulses.shift();
        pulses.push({ x: lx, y: ly, age: 0, amp, r0: 0, col, seed: rnd() * 100 });
        const sm = Math.max(view.sMul, 0.45);
        for (let i = 0; i < MAX_SPARKS; i++) {
          if (!spInfall[i] || spAge[i] >= spLife[i]) continue;
          const dx = spX[i] - gatherX;
          const dy = spY[i] - gatherY;
          const d = Math.hypot(dx, dy) || 1;
          const sp = (160 + 260 * rnd()) * sm * (0.6 + g);
          spInfall[i] = 0;
          spVX[i] = dx / d * sp - dy / d * sp * 0.3 * infallDir;
          spVY[i] = dy / d * sp + dx / d * sp * 0.3 * infallDir;
          spAge[i] = 0;
          spLife[i] = 0.7 + 0.6 * rnd();
        }
        gatherX = lx;
        gatherY = ly;
        coreCol = col;
        coreFlash = Math.max(coreFlash, 0.5 + 0.5 * g);
        for (let k = 0; k < 8 + Math.round(g * 22); k++) {
          const a = rnd() * TAU;
          const sp = (110 + 260 * rnd()) * sm * (0.5 + g);
          emitSpark(lx, ly, Math.cos(a) * sp / 0.12, Math.sin(a) * sp / 0.12, bias);
        }
      }
      press = null;
      gatherG = cancelled ? 0 : gatherG;
      try {
        if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      } catch {
      }
      wake();
    };
    const onUp = (e) => {
      ptrButtons = e.buttons;
      endPress(e, false);
      if (drag && drag.id === e.pointerId) endDrag();
      if (e.pointerType !== "mouse") ptrIn = false;
      wake();
    };
    const onCancel = (e) => {
      endPress(e, true);
      if (drag && drag.id === e.pointerId) endDrag();
      ptrIn = false;
      wake();
    };
    const startDrag = (e, which) => {
      const s2 = settingsRef.current;
      if (!e.isPrimary || e.button !== 0 || orbit.age < 1 || drag || !bool(s2.interaction.drag, true)) return;
      e.stopPropagation();
      which.vx *= 0.18;
      which.vy *= 0.18;
      which.bvx *= 0.18;
      which.bvy *= 0.18;
      which.held = true;
      which.tx = which.x;
      which.ty = which.y;
      ptrCX = e.clientX;
      ptrCY = e.clientY;
      rectStale = true;
      const [lx, ly] = toLayout(e.clientX, e.clientY);
      const base = which === gold ? SUN_AT : STAR_AT;
      contentPx(base[0] + which.x, base[1] + which.y, which === gold ? SUN_Z : 0.5, tmp);
      drag = { id: e.pointerId, which, ox: tmp[0] - lx, oy: tmp[1] - ly };
      try {
        ;
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
      root.style.cursor = "grabbing";
      wake();
    };
    const endDrag = () => {
      if (!drag) return;
      const w = drag.which;
      if (w.held) {
        w.held = false;
        w.tx = 0;
        w.ty = 0;
      }
      drag = null;
      root.style.cursor = "";
      wake();
    };
    const onSunDown = (e) => startDrag(e, gold);
    const onStarDown = (e) => startDrag(e, blue);
    const onHandleMove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      ptrCX = e.clientX;
      ptrCY = e.clientY;
      wake();
    };
    const onHandleUp = (e) => {
      if (drag && drag.id === e.pointerId) endDrag();
    };
    const onScroll = () => {
      rectStale = true;
      scrollDirty = true;
      wake();
    };
    const measure = () => {
      const cs = getComputedStyle(root);
      W = parseFloat(cs.width) || root.clientWidth;
      H = parseFloat(cs.height) || root.clientHeight;
    };
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (!cr) return;
      W = cr.width;
      H = cr.height;
      const r = root.getBoundingClientRect();
      shown = W > 0 ? r.width / W : 1;
      rect = r;
      rectStale = false;
      scrollDirty = true;
      resizeBuffer();
      wake();
    });
    const io = new IntersectionObserver((es) => {
      onScreen = es.some((x) => x.isIntersecting);
      if (onScreen) wake();
    });
    const onVis = () => {
      visible = document.visibilityState !== "hidden";
      if (visible) wake();
    };
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    reduced = !!mq?.matches;
    const onMq = () => {
      reduced = !!mq?.matches;
      wake();
    };
    const onLost = (e) => {
      e.preventDefault();
      lost = true;
      ready = false;
      revealed = false;
      canvas.style.visibility = "hidden";
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const onRestored = () => {
      lost = false;
      paths = [];
      genKey = "";
      skyKey = "";
      skyVao = null;
      skyBuf = null;
      scene = null;
      lum = null;
      downs = [];
      ups = [];
      bloomKey = "";
      setup();
      wake();
    };
    measure();
    setup();
    if (failed) {
      root.dataset.webgl = "unavailable";
    }
    resizeBuffer();
    ro.observe(root);
    io.observe(root);
    document.addEventListener("visibilitychange", onVis);
    mq?.addEventListener?.("change", onMq);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    window.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onCancel);
    document.documentElement.addEventListener("pointerleave", onLeave);
    sunHandle.addEventListener("pointerdown", onSunDown);
    starHandle.addEventListener("pointerdown", onStarDown);
    for (const h of [sunHandle, starHandle]) {
      h.addEventListener("pointermove", onHandleMove);
      h.addEventListener("pointerup", onHandleUp);
      h.addEventListener("pointercancel", onHandleUp);
      h.addEventListener("lostpointercapture", onHandleUp);
    }
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    wake();
    return () => {
      disposed = true;
      wakeRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq?.removeEventListener?.("change", onMq);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onCancel);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      sunHandle.removeEventListener("pointerdown", onSunDown);
      starHandle.removeEventListener("pointerdown", onStarDown);
      for (const h of [sunHandle, starHandle]) {
        h.removeEventListener("pointermove", onHandleMove);
        h.removeEventListener("pointerup", onHandleUp);
        h.removeEventListener("pointercancel", onHandleUp);
        h.removeEventListener("lostpointercapture", onHandleUp);
      }
      window.removeEventListener("scroll", onScroll, { capture: true });
      if (gl && !gl.isContextLost()) {
        disposePaths();
        for (const pr of Object.values(progs)) if (pr) gl.deleteProgram(pr.p);
        for (const pp of pendingProgs) gl.deleteProgram(pp.p);
        dropTarget(gl, scene);
        dropTarget(gl, lum);
        downs.forEach((t) => dropTarget(gl, t));
        ups.forEach((t) => dropTarget(gl, t));
        if (quadVao) gl.deleteVertexArray(quadVao);
        if (quadBuf) gl.deleteBuffer(quadBuf);
        if (skyVao) gl.deleteVertexArray(skyVao);
        if (skyBuf) gl.deleteBuffer(skyBuf);
        if (sparkVao) gl.deleteVertexArray(sparkVao);
        if (sparkBuf) gl.deleteBuffer(sparkBuf);
      }
      gl = null;
    };
  }, []);
  const s = settings;
  const fade = clamp(num(s.adv.edgeFade, 12), 0, 40);
  const mask = fade > 0 ? `linear-gradient(to bottom, transparent, black ${fade}%, black ${100 - fade}%, transparent)` : void 0;
  const handleStyle = {
    position: "absolute",
    left: 0,
    top: 0,
    width: 44,
    height: 44,
    borderRadius: "50%",
    touchAction: "none",
    cursor: "grab",
    pointerEvents: "none",
    transform: "translate(-9999px, -9999px)"
  };
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      ref: rootRef,
      role: "img",
      "aria-label": "A golden sun and an icy blue star trailing streams of stars round one orbit",
      style: {
        position: "relative",
        width: "100%",
        height: "100%",
        aspectRatio: `${REF_W} / ${REF_H}`,
        overflow: "hidden",
        background: s.background,
        touchAction: "pan-y",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        maskImage: mask,
        WebkitMaskImage: mask,
        ...style
      }
    },
    /* @__PURE__ */ React.createElement(
      "canvas",
      {
        ref: canvasRef,
        style: {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          visibility: "hidden",
          opacity: 0
        }
      }
    ),
    /* @__PURE__ */ React.createElement("div", { ref: sunHandleRef, style: handleStyle }),
    /* @__PURE__ */ React.createElement("div", { ref: starHandleRef, style: handleStyle })
  );
}
window.CometOrbit = CometOrbit;
