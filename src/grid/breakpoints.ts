/** Ionic's grid breakpoints (min width, dp), widest first. */
export const BREAKPOINTS = [
  ['Xl', 1200],
  ['Lg', 992],
  ['Md', 768],
  ['Sm', 576],
  ['Xs', 0],
] as const;

/** `fixed` grid widths per breakpoint. */
export const FIXED: Record<string, number> = { Sm: 540, Md: 720, Lg: 960, Xl: 1140 };

/** The breakpoints that apply at `width`, widest first. */
export const activeBreakpoints = (width: number) => BREAKPOINTS.filter(([, min]) => width >= min).map(([name]) => name);
