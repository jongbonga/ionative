import { Color } from '@nativescript/core';

/** Anything with a NativeScript style (every View). */
type Styled = { style: { getCssVariable(name: string): string | null } };

export type IonColorName = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger' | 'light' | 'medium' | 'dark';

/** Ionic 8 defaults. Used only when `ionative/css/ionative.css` is not imported. */
const DEFAULTS: Record<IonColorName, [base: string, contrast: string]> = {
  primary: ['#0054e9', '#ffffff'],
  secondary: ['#0163aa', '#ffffff'],
  tertiary: ['#6030ff', '#ffffff'],
  success: ['#2dd55b', '#000000'],
  warning: ['#ffc409', '#000000'],
  danger: ['#c5000f', '#ffffff'],
  light: ['#f4f5f8', '#000000'],
  medium: ['#636469', '#ffffff'],
  dark: ['#222428', '#ffffff'],
};

export const isIonColorName = (c: string): c is IonColorName => c in DEFAULTS;

export interface ResolvedColor {
  base: Color;
  contrast: Color;
}

/** Black or white, whichever reads better on `c` (the YIQ brightness Ionic's color generator uses). */
export function contrastFor(c: { r: number; g: number; b: number }): '#000000' | '#ffffff' {
  return (c.r * 299 + c.g * 587 + c.b * 114) / 1000 >= 128 ? '#000000' : '#ffffff';
}

const warned = new Set<string>();

/**
 * Resolves Ionic's `color` attribute the same way Ionic does: a named color reads
 * `--ion-color-<name>` and `--ion-color-<name>-contrast` from CSS (inherited down the view tree,
 * so `.ns-dark` or a parent class can re-theme a subtree). Any other value is used as a literal color,
 * with black or white as its contrast. A value that is not a color at all (a typo) falls back to
 * `fallback` with one console warning, instead of throwing inside a view's style refresh.
 *
 * The CSS variables are read on every call, so calling it again after a theme change gives the new colors.
 */
export function resolveIonColor(view: Styled, color: string | undefined, fallback: IonColorName = 'primary'): ResolvedColor {
  let name = (color || fallback).trim();
  if (!isIonColorName(name)) {
    if (Color.isValid(name)) {
      const base = new Color(name);
      return { base, contrast: new Color(contrastFor(base)) };
    }
    if (!warned.has(name)) {
      warned.add(name);
      console.warn(`IONative: "${name}" is not an Ionic color name or a CSS color; using "${fallback}".`);
    }
    name = fallback;
  }
  const css = (v: string) => {
    const value = view.style.getCssVariable(v)?.trim();
    return value && Color.isValid(value) ? value : null;
  };
  const [base, contrast] = DEFAULTS[name as IonColorName];
  return {
    base: new Color(css(`--ion-color-${name}`) ?? base),
    contrast: new Color(css(`--ion-color-${name}-contrast`) ?? contrast),
  };
}

export const withAlpha = (c: Color, alpha: number) => new Color(Math.round(alpha * 255), c.r, c.g, c.b);
