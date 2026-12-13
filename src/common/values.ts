/**
 * Ionic 9 fires `ionChange` on a select only when the value really changed. Values can be primitives or
 * arrays (multiple selects), compared element by element in order-insensitive fashion for arrays.
 */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    const rest = [...b];
    for (const item of a) {
      const i = rest.findIndex((x) => Object.is(x, item));
      if (i < 0) return false;
      rest.splice(i, 1);
    }
    return true;
  }
  return false;
}

/**
 * Ionic 9 made `autocorrect` a boolean (default false). The old string form `"on"` / `"off"` still arrives from
 * markup (`autocorrect="off"` is the attribute string), so strings are read as Ionic 8 meant them.
 */
export function toAutocorrect(value: unknown): boolean {
  if (typeof value === 'string') return value.toLowerCase() === 'on' || value.toLowerCase() === 'true' || value === '';
  return !!value;
}

/** Moves a sheet to the next breakpoint, wrapping to the first: what tapping the handle does with `handleBehavior="cycle"`. */
export function nextBreakpoint(stops: number[], current: number): number | undefined {
  const sorted = [...new Set(stops.filter((s) => s > 0))].sort((a, b) => a - b);
  if (!sorted.length) return undefined;
  const i = sorted.findIndex((s) => s > current + 1e-6);
  return i < 0 ? sorted[0] : sorted[i];
}

/**
 * Whether an edge swipe that dragged `dx` of `width` (px) with release velocity `vx` (px/s) pops the page:
 * past a third of the width, or flung to the right.
 */
export function shouldCompleteSwipe(dx: number, width: number, vx: number): boolean {
  if (width <= 0) return false;
  return dx > width / 3 || (dx > width / 10 && vx > 800);
}
