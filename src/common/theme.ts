import { ActionBar, Application, Color, eachDescendant, isIOS, type View } from '@nativescript/core';

/** Anything with a NativeScript style (every View). */
type Styled = { style: { getCssVariable(name: string): string | null } };

/**
 * True in dark mode. NativeScript puts `ns-dark` on the root view (from the system appearance, or because
 * the app forced it), so the root's class is the source of truth; before there is a root, the system setting.
 */
export function isDarkMode(): boolean {
  const root = Application.getRootView();
  if (root) return root.cssClasses.has('ns-dark');
  return Application.systemAppearance?.() === 'dark';
}

/** A color from a CSS variable, or `light` / `dark` when the variable is unset or not a color. */
export function themeColor(view: Styled, variable: string, light: string, dark: string = light): Color {
  const value = view.style.getCssVariable(variable)?.trim();
  return new Color(value && Color.isValid(value) ? value : isDarkMode() ? dark : light);
}

/** Ionic's `--ion-text-color` (black, or white in dark mode, without the stylesheet). */
export const ionTextColor = (view: Styled) => themeColor(view, '--ion-text-color', '#000000', '#ffffff');
/** Ionic's `--ion-background-color` (white, or black in dark mode, without the stylesheet). */
export const ionBackgroundColor = (view: Styled) => themeColor(view, '--ion-background-color', '#ffffff', '#000000');

const defaults = new WeakMap<object, Map<string, unknown>>();

/**
 * Sets a component's default for a style property without taking it away from the app: the value is only
 * written while the property is unset or still holds what this function wrote earlier. Call it from
 * `onLoaded` / `refreshIonStyle` (not the constructor), when the app's CSS has already been applied.
 */
export function styleDefault(view: View, key: string, value: unknown): void {
  const style = view.style as any;
  let mine = defaults.get(view);
  if (!mine) defaults.set(view, (mine = new Map()));
  const current = style[key];
  if (current != null && current !== mine.get(key)) return;
  mine.set(key, value);
  style[key] = value;
}

/**
 * Re-applies every IONative component's colors under `root` (default: the whole app, open modals included).
 * Components resolve their colors from CSS variables and system colors when they style themselves, so this
 * is what makes them follow a theme change. It runs by itself when the system switches between light and
 * dark; call it after changing the theme by hand (toggling a class that redefines `--ion-*` variables).
 */
export function refreshIonTheme(root: View | undefined = Application.getRootView()): void {
  if (!root) return;
  const roots = [root, ...(((root as any)._getRootModalViews?.() as View[] | undefined) ?? [])];
  for (const top of roots) {
    const refresh = (view: any) => {
      try {
        view.refreshIonStyle?.();
        // NativeScript writes a new title color into the iOS bar appearance without re-assigning it, so the
        // title keeps the old color until the next navigation: apply it again and re-assign the appearance.
        const bar = isIOS && view instanceof ActionBar ? (view as any).navBar : undefined;
        if (bar) {
          (view as any).setColor(bar, view.color);
          (view as any)._updateAppearance(bar, (view as any)._getAppearance(bar));
        }
      } catch (error) {
        console.error('IONative: refreshIonStyle failed', error);
      }
      return true;
    };
    refresh(top);
    eachDescendant(top, refresh);
  }
}

let installed = false;

/** Follows the system appearance. Installed once, when the library is imported. */
export function installThemeRefresh(): void {
  if (installed) return;
  installed = true;
  // NativeScript updates the root's ns-light / ns-dark class in the same event: refresh after its CSS pass.
  Application.on(Application.systemAppearanceChangedEvent, () => setTimeout(() => refreshIonTheme(), 0));
}
