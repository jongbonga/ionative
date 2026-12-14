/**
 * Ionicons, drawn natively. Icons are registered as in Ionic (`addIcons({ home, settingsOutline })` with the
 * values from `ionicons/icons`), so only the icons an app imports ship in its bundle. Each SVG is parsed once
 * into shapes of absolute M/L/C/Z commands, painted like a browser paints Ionicons (fill, then stroke, in the
 * current color), which the platform renderers turn into a UIBezierPath / android.graphics.Path.
 *
 * This module is platform-free so it can be tested off-device.
 */

/** One drawing command in viewBox units: M x y, L x y, C x1 y1 x2 y2 x y, Z. */
export type IconCommand = ['M' | 'L', number, number] | ['C', number, number, number, number, number, number] | ['Z'];

export interface IconShape {
  commands: IconCommand[];
  /** Painted with the current color (false for `fill="none"` / `.ionicon-fill-none`). */
  fill: boolean;
  /** Stroke width in viewBox units. Ionicons stroke every shape with the current color: 1 unless `.ionicon-stroke-width` (32). */
  stroke: number;
  cap: 'butt' | 'round' | 'square';
  join: 'miter' | 'round' | 'bevel';
  miterLimit: number;
  evenOdd: boolean;
}

export interface IconData {
  /** viewBox: min-x, min-y, width, height. */
  viewBox: [number, number, number, number];
  shapes: IconShape[];
}

/** Ionic's modes: `ios` on iOS, `md` on Android. */
export type IconMode = 'ios' | 'md';

/** What an `<ion-icon>` names: `name`, an `icon` (SVG data, or `{ ios, md }`), and per-mode `ios` / `md` names. */
export interface IconRef {
  name?: string;
  icon?: string | { ios?: string; md?: string };
  ios?: string;
  md?: string;
}

const registry = new Map<string, string>();
const parsed = new Map<string, IconData>();
const warned = new Set<string>();

/** `settingsOutline` → `settings-outline`, `logoIonic2` → `logo-ionic-2`, as Ionicons' addIcons does. */
export const toKebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])([0-9])/g, '$1-$2')
    .toLowerCase();

/**
 * Ionic's `addIcons`: register icons by name. Values are the SVG data URLs exported by `ionicons/icons`
 * (or any SVG string); each icon is usable by its key as given and in kebab-case
 * (`addIcons({ settingsOutline })` → `<IonIcon name="settings-outline">`).
 */
export function addIcons(icons: Record<string, string>) {
  for (const [name, svg] of Object.entries(icons)) {
    register(name, svg);
    const kebab = toKebab(name);
    if (kebab !== name) register(kebab, svg);
  }
}

function register(name: string, svg: string) {
  const existing = registry.get(name);
  if (existing && existing !== svg) console.warn(`[IONative] Multiple icons were mapped to name "${name}". The last one wins.`);
  registry.set(name, svg);
}

/** Whether `name` was registered with `addIcons`. */
export function hasIcon(name?: string | null): boolean {
  return !!name && registry.has(name);
}

/** Names registered so far (kebab-case and as given). */
export function registeredIcons(): string[] {
  return [...registry.keys()];
}

/** SVG data (data URL or markup) rather than an icon name, as Ionicons' `isSrc` decides. */
export const isSrc = (value: string) => /^data:|^<svg|[/.]/.test(value.trim());

/** Ionic's name resolution: `ios` / `md` win in their mode, else `name`; lower-cased, letters, digits and dashes only. */
export function getIconName(ref: IconRef, mode: IconMode): string | null {
  let name: string | undefined;
  if (ref.ios && mode === 'ios') name = ref.ios;
  else if (ref.md && mode === 'md') name = ref.md;
  else name = ref.name ?? (typeof ref.icon === 'string' && !isSrc(ref.icon) ? ref.icon : undefined);
  name = name?.trim().toLowerCase();
  return name && /^[a-z0-9-]+$/.test(name) ? name : null;
}

/**
 * The SVG to draw for an `<ion-icon>`, as Ionicons' `getUrl` resolves it: SVG data passed as `icon`, else the
 * registered icon for the mode's name, else `icon[mode]`. Undefined (with one warning) if nothing matches.
 */
export function resolveIcon(ref: IconRef | string | undefined, mode: IconMode): string | undefined {
  if (!ref) return undefined;
  if (typeof ref === 'string') ref = isSrc(ref) ? { icon: ref } : { name: ref };
  if (typeof ref.icon === 'string' && isSrc(ref.icon)) return ref.icon;
  const name = getIconName(ref, mode);
  if (name) {
    const svg = registry.get(name) ?? registry.get(toKebab(name));
    if (svg) return svg;
  }
  if (ref.icon && typeof ref.icon === 'object') {
    const src = ref.icon[mode];
    if (src && isSrc(src)) return src;
  }
  const missing = name ?? JSON.stringify(ref);
  if (!warned.has(missing)) {
    warned.add(missing);
    console.warn(`[IONative] Could not load icon "${missing}". Register it with addIcons({ ... }) from 'ionicons/icons', or call addAllIcons() from 'ionative/icons/all'.`);
  }
  return undefined;
}

/** A short stable key for an SVG (cache and file names). */
export function iconKey(svg: string): string {
  let h = 5381;
  for (let i = 0; i < svg.length; i++) h = ((h << 5) + h + svg.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Parses an SVG (data URL or markup) once; later calls hit the cache. */
export function getIconData(svg: string): IconData {
  let data = parsed.get(svg);
  if (!data) {
    data = parseSvg(svgMarkup(svg));
    parsed.set(svg, data);
  }
  return data;
}

function svgMarkup(src: string) {
  const s = src.trim();
  if (s.startsWith('<')) return s;
  const comma = s.indexOf(',');
  const meta = s.slice(0, comma), body = s.slice(comma + 1);
  if (/;base64$/.test(meta)) {
    if (typeof atob === 'function') return atob(body);
    throw new Error('[IONative] base64 SVG data needs atob');
  }
  try {
    return decodeURIComponent(body);
  } catch {
    return body;
  }
}

type Attrs = Record<string, string>;
const attrs = (tag: string): Attrs => Object.fromEntries([...tag.matchAll(/([a-zA-Z:-]+)\s*=\s*(?:'([^']*)'|"([^"]*)")/g)].map((m) => [m[1], m[2] ?? m[3]]));
const num = (v: string | undefined, d = 0) => (v === undefined || v === '' ? d : parseFloat(v));
const classes = (a: Attrs) => (a.class ?? '').split(/\s+/);

/**
 * Ionicons' look: the host sets `fill: currentColor`, `.ionicon` sets `stroke: currentColor`, `.ionicon-fill-none`
 * sets `fill: none` and `.ionicon-stroke-width` sets `stroke-width: 32px`. CSS beats presentation attributes,
 * and fill / stroke-width inherit from `<svg>` and `<g>`.
 */
export function parseSvg(svg: string): IconData {
  const rootTag = svg.match(/<svg\b[^>]*>/)?.[0] ?? '';
  const root = attrs(rootTag);
  const vb = (root.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  const viewBox: IconData['viewBox'] = vb.length === 4 && vb.every((v) => !isNaN(v)) ? (vb as any) : [0, 0, num(root.width, 512), num(root.height, 512)];

  type Paint = { fill: boolean; stroke: number; cap: IconShape['cap']; join: IconShape['join']; miterLimit: number; evenOdd: boolean; transform: Matrix };
  const inherit = (parent: Paint, a: Attrs): Paint => {
    const cls = classes(a);
    const fillAttr = a.fill !== undefined ? a.fill !== 'none' : parent.fill;
    const widthAttr = a['stroke-width'] !== undefined ? num(a['stroke-width'], 1) : parent.stroke;
    return {
      fill: cls.includes('ionicon-fill-none') ? false : fillAttr,
      stroke: a.stroke === 'none' ? 0 : cls.includes('ionicon-stroke-width') ? 32 : widthAttr,
      cap: (a['stroke-linecap'] as IconShape['cap']) ?? parent.cap,
      join: (a['stroke-linejoin'] as IconShape['join']) ?? parent.join,
      miterLimit: num(a['stroke-miterlimit'], parent.miterLimit),
      evenOdd: a['fill-rule'] !== undefined ? a['fill-rule'] === 'evenodd' : parent.evenOdd,
      transform: a.transform ? multiply(parent.transform, parseTransform(a.transform)) : parent.transform,
    };
  };

  const base: Paint = { fill: true, stroke: 1, cap: 'butt', join: 'miter', miterLimit: 4, evenOdd: false, transform: IDENTITY };
  const stack: Paint[] = [inherit(base, root)];
  const shapes: IconShape[] = [];
  const body = svg.slice(svg.indexOf(rootTag) + rootTag.length);
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g)) {
    const [, closing, tag, rest, selfClosing] = m;
    const parent = stack[stack.length - 1];
    if (closing) {
      if (tag === 'g' && stack.length > 1) stack.pop();
      continue;
    }
    if (tag === 'g') {
      if (!selfClosing) stack.push(inherit(parent, attrs(rest)));
      continue;
    }
    const d = shapePath(tag, attrs(rest));
    if (d === undefined) continue;
    const paint = inherit(parent, attrs(rest));
    if (!paint.fill && !paint.stroke) continue;
    const { transform, ...style } = paint;
    shapes.push({ commands: applyMatrix(parsePath(d), transform), ...style });
  }
  return { viewBox, shapes };
}

/** A basic shape as path data, or undefined for elements that don't draw. */
function shapePath(tag: string, a: Attrs): string | undefined {
  switch (tag) {
    case 'path':
      return a.d ?? '';
    case 'circle':
    case 'ellipse': {
      const cx = num(a.cx), cy = num(a.cy), rx = num(a.rx ?? a.r), ry = num(a.ry ?? a.r);
      if (rx <= 0 || ry <= 0) return '';
      return `M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy - ry}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}Z`;
    }
    case 'rect': {
      const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height);
      if (w <= 0 || h <= 0) return '';
      // SVG: a missing rx takes ry and vice versa; both clamp to half the side.
      let rx = a.rx !== undefined ? num(a.rx) : a.ry !== undefined ? num(a.ry) : 0;
      let ry = a.ry !== undefined ? num(a.ry) : rx;
      rx = Math.min(Math.max(rx, 0), w / 2);
      ry = Math.min(Math.max(ry, 0), h / 2);
      if (!rx || !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return (
        `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}` +
        `H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`
      );
    }
    case 'line':
      return `M${num(a.x1)} ${num(a.y1)}L${num(a.x2)} ${num(a.y2)}`;
    case 'polyline':
    case 'polygon':
      return `M${(a.points ?? '').trim()}${tag === 'polygon' ? 'Z' : ''}`;
    default:
      return undefined;
  }
}

/** Affine matrix [a, b, c, d, e, f], as in SVG's matrix(). */
type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

export function parseTransform(value: string): Matrix {
  let m = IDENTITY;
  for (const [, fn, args] of value.matchAll(/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g)) {
    const v = args.trim().split(/[\s,]+/).map(Number);
    let t: Matrix = IDENTITY;
    if (fn === 'matrix') t = v as Matrix;
    else if (fn === 'translate') t = [1, 0, 0, 1, v[0], v[1] ?? 0];
    else if (fn === 'scale') t = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    else if (fn === 'rotate') {
      const r = (v[0] * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r);
      const [cx, cy] = [v[1] ?? 0, v[2] ?? 0];
      t = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
    } else if (fn === 'skewX') t = [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0];
    else if (fn === 'skewY') t = [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0];
    m = multiply(m, t);
  }
  return m;
}

function applyMatrix(commands: IconCommand[], m: Matrix): IconCommand[] {
  if (m === IDENTITY) return commands;
  const p = (x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] as const;
  return commands.map((c): IconCommand => {
    if (c[0] === 'Z') return c;
    if (c[0] === 'C') return ['C', ...p(c[1], c[2]), ...p(c[3], c[4]), ...p(c[5], c[6])];
    return [c[0], ...p(c[1], c[2])];
  });
}

/** SVG path data → absolute M/L/C/Z (H, V, S, Q, T and A converted). */
export function parsePath(d: string): IconCommand[] {
  const out: IconCommand[] = [];
  const tokens = d.match(/[a-zA-Z]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) ?? [];
  let i = 0;
  let cmd = '';
  let x = 0, y = 0, sx = 0, sy = 0;
  // Reflection points for S and T: the last cubic's second control point, the last quadratic's control point.
  let lastCubic: [number, number] | null = null;
  let lastQuad: [number, number] | null = null;
  const isNum = (t: string | undefined) => t !== undefined && !/^[a-zA-Z]$/.test(t);
  const n = () => parseFloat(tokens[i++]);
  // Arc flags may be packed with what follows ("a1 1 0 011 1"): take one digit.
  const flag = () => {
    const t = tokens[i];
    if (t.length > 1 && /^[01]/.test(t)) {
      tokens[i] = t.slice(1);
      return +t[0];
    }
    i++;
    return +t;
  };
  const cubic = (x1: number, y1: number, x2: number, y2: number, ex: number, ey: number) => {
    out.push(['C', x1, y1, x2, y2, ex, ey]);
    lastCubic = [x2, y2];
    x = ex;
    y = ey;
  };
  const quad = (qx: number, qy: number, ex: number, ey: number) => {
    out.push(['C', x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey]);
    lastQuad = [qx, qy];
    x = ex;
    y = ey;
  };

  while (i < tokens.length) {
    if (!isNum(tokens[i])) cmd = tokens[i++];
    else if (!cmd) {
      i++;
      continue;
    }
    if (cmd !== 'Z' && cmd !== 'z' && !isNum(tokens[i])) {
      // A command without its numbers: skip it.
      continue;
    }
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    const upper = cmd.toUpperCase();
    const prevCubic = lastCubic, prevQuad = lastQuad;
    lastCubic = null;
    lastQuad = null;
    switch (upper) {
      case 'M':
        x = ox + n();
        y = oy + n();
        sx = x;
        sy = y;
        out.push(['M', x, y]);
        // Further pairs are implicit linetos.
        cmd = rel ? 'l' : 'L';
        break;
      case 'L':
        x = ox + n();
        y = oy + n();
        out.push(['L', x, y]);
        break;
      case 'H':
        x = ox + n();
        out.push(['L', x, y]);
        break;
      case 'V':
        y = oy + n();
        out.push(['L', x, y]);
        break;
      case 'C': {
        const x1 = ox + n(), y1 = oy + n(), x2 = ox + n(), y2 = oy + n(), ex = ox + n(), ey = oy + n();
        cubic(x1, y1, x2, y2, ex, ey);
        break;
      }
      case 'S': {
        const [x1, y1] = prevCubic ? [2 * x - prevCubic[0], 2 * y - prevCubic[1]] : [x, y];
        const x2 = ox + n(), y2 = oy + n(), ex = ox + n(), ey = oy + n();
        cubic(x1, y1, x2, y2, ex, ey);
        break;
      }
      case 'Q': {
        const qx = ox + n(), qy = oy + n();
        quad(qx, qy, ox + n(), oy + n());
        break;
      }
      case 'T': {
        const [qx, qy] = prevQuad ? [2 * x - prevQuad[0], 2 * y - prevQuad[1]] : [x, y];
        quad(qx, qy, ox + n(), oy + n());
        break;
      }
      case 'A': {
        const rx = n(), ry = n(), rot = n(), large = flag(), sweep = flag();
        const ex = ox + n(), ey = oy + n();
        for (const c of arc(x, y, rx, ry, rot, large, sweep, ex, ey)) out.push(c);
        x = ex;
        y = ey;
        break;
      }
      case 'Z':
        out.push(['Z']);
        x = sx;
        y = sy;
        // A subpath after Z without M starts at the closed subpath's start.
        if (isNum(tokens[i])) cmd = rel ? 'l' : 'L';
        break;
      default:
        // Unknown command: skip its numbers.
        while (isNum(tokens[i])) i++;
    }
  }
  return out;
}

/** Elliptical arc → cubic Béziers (SVG 1.1 implementation notes, F.6). */
function arc(x1: number, y1: number, rx: number, ry: number, angle: number, large: number, sweep: number, x2: number, y2: number): IconCommand[] {
  if (x1 === x2 && y1 === y2) return [];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (!rx || !ry) return [['L', x2, y2]];
  const phi = (angle * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const numerator = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const denominator = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, numerator / denominator));
  const cxp = (coef * rx * y1p) / ry, cyp = (-coef * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angleBetween = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  let t = angleBetween(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = angleBetween((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  else if (sweep && dt < 0) dt += 2 * Math.PI;
  const segments = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9));
  const delta = dt / segments, k = (4 / 3) * Math.tan(delta / 4);
  const point = (a: number) => [cx + rx * Math.cos(a) * cos - ry * Math.sin(a) * sin, cy + rx * Math.cos(a) * sin + ry * Math.sin(a) * cos];
  const tangent = (a: number) => [-rx * Math.sin(a) * cos - ry * Math.cos(a) * sin, -rx * Math.sin(a) * sin + ry * Math.cos(a) * cos];
  const out: IconCommand[] = [];
  for (let s = 0; s < segments; s++) {
    const a = t, b = t + delta;
    const [ax, ay] = point(a), [bx, by] = s === segments - 1 ? [x2, y2] : point(b);
    const [dax, day] = tangent(a), [dbx, dby] = tangent(b);
    out.push(['C', ax + k * dax, ay + k * day, bx - k * dbx, by - k * dby, bx, by]);
    t = b;
  }
  return out;
}
