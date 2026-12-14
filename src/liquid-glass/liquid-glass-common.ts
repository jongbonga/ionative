import { Application, CSSUtils } from '@nativescript/core';
import { normalizeMode, resolveActive, type LiquidGlassMode, type LiquidGlassSupport } from './liquid-glass-rules';
export * from './liquid-glass-rules';

/**
 * How IONative's own iOS components use Liquid Glass:
 * - `auto` (default): follow the system. Glass when the app runs with the iOS 26+ design, classic when the
 *   app opted out with `UIDesignRequiresCompatibility`, so components always match the system bars.
 * - `on`: glass wherever the OS can draw it (iOS 26+), even in compatibility mode.
 * - `off`: classic styling for IONative components (system bars are not affected: see docs/liquid-glass.md).
 */
export type { LiquidGlassMode };

export type LiquidGlassListener = (active: boolean) => void;

/** CSS class on the root view and open modals while glass is active, for CSS / Tailwind (`.ion-liquid-glass .x`). */
export const LIQUID_GLASS_CLASS = 'ion-liquid-glass';

export function createLiquidGlass(detect: () => Omit<LiquidGlassSupport, 'reduceTransparency'>, reduceTransparency: () => boolean) {
  let mode: LiquidGlassMode = 'auto';
  const listeners = new Set<LiquidGlassListener>();
  let cached: Omit<LiquidGlassSupport, 'reduceTransparency'> | undefined;
  const support = () => (cached ??= detect());
  const isActive = () => resolveActive(mode, support());

  /**
   * A system CSS class reaches every root and modal NativeScript creates later; views already showing are
   * updated here.
   */
  const syncCssClass = () => {
    const on = isActive();
    if (on) CSSUtils.pushToSystemCssClasses(LIQUID_GLASS_CLASS);
    else CSSUtils.removeSystemCssClass(LIQUID_GLASS_CLASS);
    const root = Application.getRootView();
    if (!root) return;
    for (const view of [root, ...(root._getRootModalViews?.() ?? [])]) {
      if (view.cssClasses.has(LIQUID_GLASS_CLASS) === on) continue;
      if (on) view.cssClasses.add(LIQUID_GLASS_CLASS);
      else view.cssClasses.delete(LIQUID_GLASS_CLASS);
      view._onCssStateChange();
    }
  };
  // Detection needs the app bundle and UIKit: wait for launch before the first sync.
  Application.on(Application.launchEvent, syncCssClass);
  Application.on(Application.displayedEvent, syncCssClass);
  // Loaded after launch (lazy route, HMR): sync now.
  if (Application.getRootView()) syncCssClass();

  return {
    /** What the device and build allow. The OS version and Info.plist are read once; Reduce Transparency is live. */
    getLiquidGlassSupport: (): LiquidGlassSupport => ({ ...support(), reduceTransparency: reduceTransparency() }),
    /** True when IONative components draw with Liquid Glass right now (mode + support). */
    isLiquidGlassActive: isActive,
    getLiquidGlassMode: () => mode,
    /**
     * App-level toggle. Accepts a mode or a boolean (`true` = `on`, `false` = `off`). Live components restyle at
     * once; overlays pick it up the next time they open.
     */
    setLiquidGlass(value: LiquidGlassMode | boolean) {
      const next = normalizeMode(value);
      if (next === mode) return;
      const before = isActive();
      mode = next;
      const after = isActive();
      if (before === after) return;
      syncCssClass();
      for (const listener of [...listeners]) listener(after);
    },
    /** Called with the new state whenever the toggle flips glass on or off. Returns an unsubscribe function. */
    onLiquidGlassChange(listener: LiquidGlassListener): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
