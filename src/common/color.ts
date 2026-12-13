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

/**
 * Resolves Ionic's `color` attribute the same way Ionic does: a named color reads
 * `--ion-color-<name>` and `--ion-color-<name>-contrast` from CSS (inherited down the view tree,
 * so `.ns-dark` or a parent class can re-theme a subtree). Any other value is used as a literal color.
 */
export function resolveIonColor(view: Styled, color: string | undefined, fallback: IonColorName = 'primary'): ResolvedColor {
  const name = color || fallback;
  if (!isIonColorName(name)) {
    return { base: new Color(name), contrast: new Color('#ffffff') };
  }
  const css = (v: string) => view.style.getCssVariable(v)?.trim() || null;
  const [base, contrast] = DEFAULTS[name];
  return {
    base: new Color(css(`--ion-color-${name}`) ?? base),
    contrast: new Color(css(`--ion-color-${name}-contrast`) ?? contrast),
  };
}

export const withAlpha = (c: Color, alpha: number) => new Color(Math.round(alpha * 255), c.r, c.g, c.b);
