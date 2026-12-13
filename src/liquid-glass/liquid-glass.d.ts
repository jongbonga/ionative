export * from './liquid-glass-common';
import type { LiquidGlassListener, LiquidGlassMode, LiquidGlassSupport } from './liquid-glass-common';

/** What the device and app build allow (all false on Android and before iOS 26). */
export declare function getLiquidGlassSupport(): LiquidGlassSupport;
/** True when IONative components draw with Liquid Glass right now. */
export declare function isLiquidGlassActive(): boolean;
export declare function getLiquidGlassMode(): LiquidGlassMode;
/** App-level toggle: 'auto' (default, follow the system), 'on' / true, 'off' / false. */
export declare function setLiquidGlass(value: LiquidGlassMode | boolean): void;
/** Listen for the toggle flipping glass on or off. Returns an unsubscribe function. */
export declare function onLiquidGlassChange(listener: LiquidGlassListener): () => void;
/** iOS only: a Liquid Glass effect, or `undefined` when glass is not active. */
export declare function glassEffect(options?: { tint?: UIColor | null; interactive?: boolean; clear?: boolean }): UIVisualEffect | undefined;
