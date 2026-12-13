import { Utils } from '@nativescript/core';
import { LiquidGlassController, type LiquidGlassInfo } from './liquid-glass-common';
export * from './liquid-glass-common';

const info = (key: string) => NSBundle.mainBundle.objectForInfoDictionaryKey(key);

/**
 * Whether the system draws Liquid Glass for this app. Three things decide it:
 * - iOS 26 or later;
 * - the app was built with the iOS 26 SDK or later (older builds keep the previous design);
 * - the app hasn't opted out with `UIDesignRequiresCompatibility` in Info.plist. Apple stops honoring that
 *   key on iOS 27 for apps built with the iOS 27 SDK; earlier builds and iOS 26 still honor it.
 */
export function detectLiquidGlass(): LiquidGlassInfo {
  const osVersion = Utils.SDK_VERSION;
  // Xcode writes the SDK's version into the bundle, e.g. "26.0".
  const sdk = parseFloat(String(info('DTPlatformVersion') ?? ''));
  const sdkVersion = Number.isFinite(sdk) ? sdk : undefined;
  const flag = info('UIDesignRequiresCompatibility');
  const optedOut = flag === true || flag === 1 || /^(yes|true|1)$/i.test(String(flag ?? ''));
  const compatibilityMode = optedOut && !(osVersion >= 27 && (sdkVersion ?? 0) >= 27);
  const reason = osVersion < 26 ? 'os-version' : sdkVersion !== undefined && sdkVersion < 26 ? 'sdk-version' : compatibilityMode ? 'compatibility-mode' : undefined;
  return { supported: !reason, reason, osVersion, sdkVersion, compatibilityMode };
}

export const liquidGlass = new LiquidGlassController(detectLiquidGlass);
