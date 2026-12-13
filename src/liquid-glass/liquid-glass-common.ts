import { Application } from '@nativescript/core';

/**
 * How IONative's own iOS components use Liquid Glass:
 * - `auto` (default): follow the system. Glass when the app runs with the iOS 26+ design, classic when the
 *   app opted out with `UIDesignRequiresCompatibility`, so components always match the system bars.
 * - `on`: glass wherever the OS can draw it (iOS 26+), even in compatibility mode.
 * - `off`: classic iOS 18 styling for IONative components (system bars are not affected: see docs/liquid-glass.md).
 */
export type LiquidGlassMode = 'auto' | 'on' | 'off';

/** What the device and the app build allow. Every field is false on Android and on iOS before 26. */
export interface LiquidGlassSupport {
  /** The OS can draw Liquid Glass (iOS 26+, UIGlassEffect present). */
  supported: boolean;
  /** The system's own chrome (tab bars, navigation bars, sheets) renders with Liquid Glass. */
  system: boolean;
  /** The app sets `UIDesignRequiresCompatibility` and the OS honors it (iOS 26 builds, or iOS 26 devices). */
  compatibilityMode: boolean;
  /** The user turned on Reduce Transparency; UIKit then draws glass frosted and more opaque by itself. */
  reduceTransparency: boolean;
  /** iOS major version, 0 on Android. */
  osVersion: number;
  /** Major version of the iOS SDK the app was built with (from DTPlatformVersion), 0 if unknown. */
  sdkVersion: number;
}

export type LiquidGlassListener = (active: boolean) => void;

/** CSS class on the root view while glass is active, for CSS / Tailwind (`.ion-liquid-glass .x`). */
export const LIQUID_GLASS_CLASS = 'ion-liquid-glass';

let mode: LiquidGlassMode = 'auto';
const listeners = new Set<LiquidGlassListener>();

export function resolveActive(m: LiquidGlassMode, support: LiquidGlassSupport): boolean {
  if (!support.supported || m === 'off') return false;
  return m === 'on' || support.system;
}

export function createLiquidGlass(detect: () => Omit<LiquidGlassSupport, 'reduceTransparency'>, reduceTransparency: () => boolean) {
  let cached: Omit<LiquidGlassSupport, 'reduceTransparency'> | undefined;
  const support = () => (cached ??= detect());
  const isActive = () => resolveActive(mode, support() as LiquidGlassSupport);

  const syncRootClass = () => {
    const root = Application.getRootView();
    if (!root) return;
    const has = root.cssClasses.has(LIQUID_GLASS_CLASS);
    if (has === isActive()) return;
    if (has) root.cssClasses.delete(LIQUID_GLASS_CLASS);
    else root.cssClasses.add(LIQUID_GLASS_CLASS);
    root._onCssStateChange();
  };
  Application.on(Application.displayedEvent, syncRootClass);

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
      const next: LiquidGlassMode = value === true ? 'on' : value === false ? 'off' : value;
      if (next === mode) return;
      const before = isActive();
      mode = next;
      const after = isActive();
      if (before === after) return;
      syncRootClass();
      listeners.forEach((l) => l(after));
    },
    /** Called with the new state whenever the toggle flips glass on or off. Returns an unsubscribe function. */
    onLiquidGlassChange(listener: LiquidGlassListener): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
