/**
 * Pure Liquid Glass rules, with no NativeScript import, so they can be unit-tested in Node
 * (tools/liquid-glass/rules.test.ts).
 */

export type LiquidGlassMode = 'auto' | 'on' | 'off';

/** Why the system does not draw Liquid Glass for this app. */
export type LiquidGlassReason = 'platform' | 'os-version' | 'sdk-version' | 'compatibility-mode';

/** What the device and the app build allow. Every flag is false on Android and on iOS before 26. */
export interface LiquidGlassSupport {
  /** The OS can draw Liquid Glass (iOS 26+, UIGlassEffect present). */
  supported: boolean;
  /** The system's own chrome (tab bars, navigation bars, sheets) renders with Liquid Glass for this app. */
  system: boolean;
  /** Why `system` is false, when it is. */
  reason?: LiquidGlassReason;
  /** The app sets `UIDesignRequiresCompatibility` and the OS honors it. */
  compatibilityMode: boolean;
  /** The user turned on Reduce Transparency; UIKit then frosts glass on its own. Read live. */
  reduceTransparency: boolean;
  /** iOS major version, 0 on Android. */
  osVersion: number;
  /** Major version of the iOS SDK the app was built with (DTPlatformVersion), 0 if unknown. */
  sdkVersion: number;
}

export interface LiquidGlassInputs {
  ios: boolean;
  osVersion: number;
  /** 0 when the bundle doesn't say. */
  sdkVersion: number;
  /** Raw `UIDesignRequiresCompatibility` value from Info.plist. */
  optOutFlag: unknown;
  /** `UIGlassEffect` exists at run time. */
  hasGlassClass: boolean;
}

/** Info.plist booleans arrive as true / 1 / "YES" depending on how the key was written. */
export function isPlistTrue(value: unknown): boolean {
  return value === true || value === 1 || /^(yes|true|1)$/i.test(String(value ?? '').trim());
}

/** Parses "26.2" / "26" into a major version; 0 when unknown. */
export function majorVersion(value: unknown): number {
  const n = parseInt(String(value ?? ''), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function evaluateLiquidGlass(i: LiquidGlassInputs): Omit<LiquidGlassSupport, 'reduceTransparency'> {
  const supported = i.ios && i.osVersion >= 26 && i.hasGlassClass;
  // Apple: the key is ignored when the app is built with the iOS 27 SDK. iOS 26 devices still honor it.
  const compatibilityMode = supported && isPlistTrue(i.optOutFlag) && !(i.sdkVersion >= 27 && i.osVersion >= 27);
  const reason: LiquidGlassReason | undefined = !i.ios
    ? 'platform'
    : !supported
      ? 'os-version'
      : i.sdkVersion !== 0 && i.sdkVersion < 26
        ? 'sdk-version'
        : compatibilityMode
          ? 'compatibility-mode'
          : undefined;
  return { supported, system: !reason, reason, compatibilityMode, osVersion: i.ios ? i.osVersion : 0, sdkVersion: i.ios ? i.sdkVersion : 0 };
}

/** Whether IONative's own components draw glass for a mode. */
export function resolveActive(mode: LiquidGlassMode, support: Pick<LiquidGlassSupport, 'supported' | 'system'>): boolean {
  if (!support.supported || mode === 'off') return false;
  return mode === 'on' || support.system;
}

export function normalizeMode(value: LiquidGlassMode | boolean): LiquidGlassMode {
  if (value === true) return 'on';
  if (value === false) return 'off';
  if (value === 'auto' || value === 'on' || value === 'off') return value;
  throw new Error(`setLiquidGlass: expected 'auto', 'on', 'off' or a boolean, got ${JSON.stringify(value)}`);
}
