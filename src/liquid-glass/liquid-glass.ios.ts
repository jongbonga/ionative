import { Utils } from '@nativescript/core';
import { createLiquidGlass, type LiquidGlassSupport } from './liquid-glass-common';
export * from './liquid-glass-common';

function infoValue(key: string): any {
  return NSBundle.mainBundle.objectForInfoDictionaryKey(key);
}

function detect(): Omit<LiquidGlassSupport, 'reduceTransparency'> {
  const osVersion = Utils.ios.MajorVersion;
  // NativeScript's own check (iOS 26+), plus the class itself: classes added in iOS 26 are undefined before it.
  const supported = (Utils.supportsGlass?.() ?? osVersion >= 26) && typeof UIGlassEffect !== 'undefined';
  // Xcode writes the SDK it built with into the app's Info.plist ("26.2").
  const sdkVersion = parseInt(String(infoValue('DTPlatformVersion') ?? ''), 10) || 0;
  const optOut = !!infoValue('UIDesignRequiresCompatibility');
  // iOS 27 SDK builds ignore the key, except on iOS 26 devices, which still honor it.
  const compatibilityMode = supported && optOut && (sdkVersion === 0 || sdkVersion < 27 || osVersion < 27);
  // An app built with an SDK older than 26 keeps the old design even on iOS 26.
  const linkedForGlass = sdkVersion === 0 || sdkVersion >= 26;
  return {
    supported,
    system: supported && linkedForGlass && !compatibilityMode,
    compatibilityMode,
    osVersion,
    sdkVersion,
  };
}

export const { getLiquidGlassSupport, isLiquidGlassActive, getLiquidGlassMode, setLiquidGlass, onLiquidGlassChange } = createLiquidGlass(detect, () => UIAccessibilityIsReduceTransparencyEnabled());

/**
 * A Liquid Glass effect, or `undefined` when glass is not active (callers then keep their classic blur / fill).
 * `tint` colors the glass; `interactive` makes it react to touches like system glass buttons.
 */
export function glassEffect(options: { tint?: UIColor | null; interactive?: boolean; clear?: boolean } = {}): UIVisualEffect | undefined {
  if (!isLiquidGlassActive()) return undefined;
  const effect = UIGlassEffect.effectWithStyle(options.clear ? UIGlassEffectStyle.Clear : UIGlassEffectStyle.Regular);
  if (options.tint) effect.tintColor = options.tint;
  effect.interactive = !!options.interactive;
  return effect;
}
