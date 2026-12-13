/**
 * Ionicons, drawn natively. Register icons like Ionic does (`addIcons({ home, settingsOutline })` from
 * the `ionicons/icons` package); each SVG is parsed once into absolute move/line/cubic/close commands that
 * the platform renderers turn into a CGPath / android.graphics.Path, so icons take tint like Ionic's.
 */

/** One drawing command: M x y, L x y, C x1 y1 x2 y2 x y, Z. */
export type IconCommand = ['M' | 'L', number, number] | ['C', number, number, number, number, number, number] | ['Z'];

export interface IconShape {
  commands: IconCommand[];
  /** Stroke width in viewBox units, or 0 for a filled shape. */
  stroke: number;
  cap: 'butt' | 'round' | 'square';
  join: 'miter' | 'round' | 'bevel';
  evenOdd: boolean;
}

export interface IconData {
  size: number;
  shapes: IconShape[];
}

const svgs = new Map<string, string>();
const parsed = new Map<string, IconData>();

/** `settingsOutline` → `settings-outline`, as Ionic's addIcons does. */
const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([a-zA-Z])([0-9])/g, '$1-$2').toLowerCase();

/** Ionic's `addIcons`: values are Ionicons data URLs (or raw SVG strings); names are usable camelCase or kebab-case. */
export function addIcons(icons: Record<string, string>) {
  for (const [name, svg] of Object.entries(icons)) {
    svgs.set(name, svg);
    svgs.set(kebab(name), svg);
  }
}

export function hasIcon(name?: string) {
  return !!name && svgs.has(name);
}

export function getIconData(name: string): IconData | undefined {
  if (!parsed.has(name)) {
    const svg = svgs.get(name);
    if (!svg) return undefined;
    parsed.set(name, parseSvg(decodeURIComponent(svg.replace(/^data:image\/svg\+xml;utf8,/, ''))));
  }
  return parsed.get(name);
}

const attrs = (tag: string) => Object.fromEntries([...tag.matchAll(/([a-z-]+)='([^']*)'|([a-z-]+)="([^"]*)"/g)].map((m) => [m[1] ?? m[3], m[2] ?? m[4]]));
const num = (v: string | undefined, d = 0) => (v === undefined ? d : parseFloat(v));

function parseSvg(svg: string): IconData {
  const root = attrs(svg.match(/<svg[^>]*>/)?.[0] ?? '');
  const size = num(root.viewBox?.split(/\s+/)[2], 512);
  const shapes: IconShape[] = [];
  for (const [, tag, rest] of svg.matchAll(/<(path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*)\/?>/g)) {
    const a = attrs(rest);
    const cls = a.class ?? '';
    const fillNone = a.fill === 'none' || cls.includes('ionicon-fill-none');
    const strokeWidth = a['stroke-width'] ? num(a['stroke-width']) : cls.includes('ionicon-stroke-width') || fillNone ? 32 : 0;
    let d = a.d ?? '';
    if (tag === 'circle' || tag === 'ellipse') {
      const cx = num(a.cx), cy = num(a.cy), rx = num(a.rx ?? a.r), ry = num(a.ry ?? a.r);
      d = `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
    } else if (tag === 'rect') {
      const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height);
      const rx = Math.min(num(a.rx ?? a.ry), w / 2), ry = Math.min(num(a.ry ?? a.rx), h / 2);
      d = rx || ry
        ? `M${x + rx} ${y}h${w - 2 * rx}a${rx} ${ry} 0 0 1 ${rx} ${ry}v${h - 2 * ry}a${rx} ${ry} 0 0 1 ${-rx} ${ry}h${-(w - 2 * rx)}a${rx} ${ry} 0 0 1 ${-rx} ${-ry}v${-(h - 2 * ry)}a${rx} ${ry} 0 0 1 ${rx} ${-ry}z`
        : `M${x} ${y}h${w}v${h}h${-w}z`;
    } else if (tag === 'line') {
      d = `M${num(a.x1)} ${num(a.y1)}L${num(a.x2)} ${num(a.y2)}`;
    } else if (tag === 'polyline' || tag === 'polygon') {
      d = `M${a.points}${tag === 'polygon' ? 'z' : ''}`;
    }
    shapes.push({
      commands: parsePath(d),
      stroke: fillNone ? strokeWidth || 32 : 0,
      cap: (a['stroke-linecap'] as IconShape['cap']) ?? 'butt',
      join: (a['stroke-linejoin'] as IconShape['join']) ?? 'miter',
      evenOdd: a['fill-rule'] === 'evenodd',
    });
  }
  return { size, shapes };
}

/** SVG path data → absolute M/L/C/Z (H/V/S/Q/T/A converted). */
export function parsePath(d: string): IconCommand[] {
  const out: IconCommand[] = [];
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  let cx = 0, cy = 0, qx = 0, qy = 0; // last cubic / quadratic control points
  const n = () => parseFloat(tokens[i++]);
  const flag = () => {
    // Arc flags may be packed ("a1 1 0 011 1"): take one digit.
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
    cx = x2; cy = y2; x = ex; y = ey;
  };
  const quad = (x1: number, y1: number, ex: number, ey: number) => {
    cubic(x + (2 / 3) * (x1 - x), y + (2 / 3) * (y1 - y), ex + (2 / 3) * (x1 - ex), ey + (2 / 3) * (y1 - ey), ex, ey);
    qx = x1; qy = y1;
  };
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    const prev = out[out.length - 1]?.[0];
    switch (cmd.toUpperCase()) {
      case 'M':
        x = ox + n(); y = oy + n(); sx = x; sy = y;
        out.push(['M', x, y]);
        cmd = rel ? 'l' : 'L';
        break;
      case 'L': x = ox + n(); y = oy + n(); out.push(['L', x, y]); break;
      case 'H': x = ox + n(); out.push(['L', x, y]); break;
      case 'V': y = oy + n(); out.push(['L', x, y]); break;
      case 'C': { const a = [ox + n(), oy + n(), ox + n(), oy + n(), ox + n(), oy + n()] as const; cubic(...a); break; }
      case 'S': {
        const x1 = prev === 'C' ? 2 * x - cx : x, y1 = prev === 'C' ? 2 * y - cy : y;
        const x2 = ox + n(), y2 = oy + n(), ex = ox + n(), ey = oy + n();
        cubic(x1, y1, x2, y2, ex, ey);
        break;
      }
      case 'Q': { const x1 = ox + n(), y1 = oy + n(); quad(x1, y1, ox + n(), oy + n()); break; }
      case 'T': {
        const smooth = cmd.toUpperCase() === 'T' && (prev === 'C');
        const x1 = smooth ? 2 * x - qx : x, y1 = smooth ? 2 * y - qy : y;
        quad(x1, y1, ox + n(), oy + n());
        break;
      }
      case 'A': {
        const rx = n(), ry = n(), rot = n(), large = flag(), sweep = flag();
        const ex = ox + n(), ey = oy + n();
        arc(x, y, rx, ry, rot, large, sweep, ex, ey).forEach((c) => out.push(c));
        x = ex; y = ey;
        break;
      }
      case 'Z': out.push(['Z']); x = sx; y = sy; i += 0; cmd = ''; break;
      default: i++;
    }
    if (cmd === '') {
      // After Z, a number continues as an implicit lineto per spec; just skip to the next command.
      while (i < tokens.length && !/[a-zA-Z]/.test(tokens[i])) i++;
    }
  }
  return out;
}

/** Elliptical arc → cubic béziers (SVG implementation notes, F.6). */
function arc(x1: number, y1: number, rx: number, ry: number, angle: number, large: number, sweep: number, x2: number, y2: number): IconCommand[] {
  if (!rx || !ry) return [['L', x2, y2]];
  const phi = (angle * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
  rx = Math.abs(rx); ry = Math.abs(ry);
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (coef * rx * y1p) / ry, cyp = (-coef * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  let t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  else if (sweep && dt < 0) dt += 2 * Math.PI;
  const segments = Math.ceil(Math.abs(dt) / (Math.PI / 2));
  const delta = dt / segments, k = (4 / 3) * Math.tan(delta / 4);
  const out: IconCommand[] = [];
  const point = (t: number) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const deriv = (t: number) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  for (let s = 0; s < segments; s++) {
    const a = t1, b = t1 + delta;
    const [ax, ay] = point(a), [bx, by] = point(b), [dax, day] = deriv(a), [dbx, dby] = deriv(b);
    out.push(['C', ax + k * dax, ay + k * day, bx - k * dbx, by - k * dby, bx, by]);
    t1 = b;
  }
  return out;
}
