import { Utils } from '@nativescript/core';
import { createLiquidGlass, evaluateLiquidGlass, majorVersion } from './liquid-glass-common';
export * from './liquid-glass-common';

const infoValue = (key: string): unknown => NSBundle.mainBundle.objectForInfoDictionaryKey(key);

/**
 * Inputs for the rules in liquid-glass-rules.ts: iOS version, the SDK Xcode built with (it writes
 * DTPlatformVersion, e.g. "26.2", into the bundle), the UIDesignRequiresCompatibility key, and the
 * glass class itself (classes added in iOS 26 are undefined before it).
 */
function detect() {
  return evaluateLiquidGlass({
    ios: true,
    osVersion: Utils.ios.MajorVersion,
    sdkVersion: majorVersion(infoValue('DTPlatformVersion')),
    optOutFlag: infoValue('UIDesignRequiresCompatibility'),
    hasGlassClass: (Utils.supportsGlass?.() ?? true) && typeof UIGlassEffect !== 'undefined',
  });
}

export const { getLiquidGlassSupport, isLiquidGlassActive, getLiquidGlassMode, setLiquidGlass, onLiquidGlassChange } = createLiquidGlass(detect, () =>
  UIAccessibilityIsReduceTransparencyEnabled(),
);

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
