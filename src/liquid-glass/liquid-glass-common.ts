import { Application, CSSUtils } from '@nativescript/core';

/** `true` / `false` force it on or off; `'auto'` follows the device (the default). */
export type LiquidGlassSetting = boolean | 'auto';

/** What detection found, and why. */
export interface LiquidGlassInfo {
  /** The system draws Liquid Glass for this app (iOS 26+, built with the iOS 26 SDK, not opted out). */
  supported: boolean;
  /** Why it isn't supported, when it isn't. */
  reason?: 'platform' | 'os-version' | 'sdk-version' | 'compatibility-mode';
  /** iOS version, e.g. 26.1. */
  osVersion?: number;
  /** The iOS SDK the app was built with, e.g. 26 (undefined if the bundle doesn't say). */
  sdkVersion?: number;
  /** The app's Info.plist sets `UIDesignRequiresCompatibility`, and the system still honors it. */
  compatibilityMode?: boolean;
}

/** On the app's root view (and its modals) while Liquid Glass is on: `.ion-liquid-glass .my-bar { ... }`. */
export const LIQUID_GLASS_CLASS = 'ion-liquid-glass';

/**
 * Liquid Glass detection and switch. `liquidGlass.supported` says whether the system draws the iOS 26 design
 * for this app; `liquidGlass.enabled` whether IONative's own surfaces (FAB, toast, loading) use glass.
 * System controls (`UISwitch`, bars, sliders) always follow the system: only the app's Info.plist changes those.
 */
export class LiquidGlassController {
  private setting: LiquidGlassSetting = 'auto';
  private detected?: LiquidGlassInfo;
  private listeners = new Set<(enabled: boolean) => void>();

  constructor(private readonly detect: () => LiquidGlassInfo) {
    this.syncCssClass();
  }

  /** Detection, read once: it can't change while the app runs. */
  get info(): LiquidGlassInfo {
    return (this.detected ??= this.detect());
  }

  get supported(): boolean {
    return this.info.supported;
  }

  /** `'auto'`, or the value forced with `set()`. */
  get mode(): LiquidGlassSetting {
    return this.setting;
  }

  /** Glass is in use: supported, and not switched off. */
  get enabled(): boolean {
    return this.supported && this.setting !== false;
  }

  /** `false` turns IONative's glass surfaces off, `true` or `'auto'` back on (where supported). */
  set(value: LiquidGlassSetting): void {
    const before = this.enabled;
    this.setting = value === 'auto' ? 'auto' : !!value;
    if (this.enabled === before) return;
    this.syncCssClass();
    for (const listener of [...this.listeners]) listener(this.enabled);
  }

  /** Flips it; returns the new state (always `false` where unsupported). */
  toggle(): boolean {
    this.set(!this.enabled);
    return this.enabled;
  }

  /** Calls `listener` when `enabled` changes. Returns a function that stops listening. */
  onChange(listener: (enabled: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Keeps `.ion-liquid-glass` on the root view, open modals, and every root or modal created later. */
  private syncCssClass() {
    const on = this.enabled;
    if (on) CSSUtils.pushToSystemCssClasses(LIQUID_GLASS_CLASS);
    else CSSUtils.removeSystemCssClass(LIQUID_GLASS_CLASS);
    const root = Application.getRootView() as any;
    if (!root) return;
    for (const view of [root, ...(root._getRootModalViews?.() ?? [])]) {
      if (view.cssClasses.has(LIQUID_GLASS_CLASS) === on) continue;
      view.cssClasses[on ? 'add' : 'delete'](LIQUID_GLASS_CLASS);
      view._onCssStateChange();
    }
  }
}
