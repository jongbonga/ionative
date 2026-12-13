// Unit tests for the Liquid Glass rules and controller. Run: npm run test:liquid-glass
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLiquidGlass, isPlistTrue, majorVersion, normalizeMode, resolveActive, type LiquidGlassInputs } from '../../src/liquid-glass/liquid-glass-rules.ts';

const ios = (o: Partial<LiquidGlassInputs> = {}): LiquidGlassInputs => ({ ios: true, osVersion: 26, sdkVersion: 26, optOutFlag: undefined, hasGlassClass: true, ...o });

test('plist booleans and versions', () => {
  for (const v of [true, 1, 'YES', 'yes', 'true', '1', ' YES ']) assert.equal(isPlistTrue(v), true, String(v));
  for (const v of [false, 0, 'NO', '', undefined, null, 'maybe']) assert.equal(isPlistTrue(v), false, String(v));
  assert.equal(majorVersion('26.2'), 26);
  assert.equal(majorVersion('27'), 27);
  assert.equal(majorVersion(undefined), 0);
  assert.equal(majorVersion('garbage'), 0);
});

test('detection: OS, SDK and opt-out matrix', () => {
  const cases: [string, Partial<LiquidGlassInputs>, { supported: boolean; system: boolean; reason?: string; compatibilityMode: boolean }][] = [
    ['android', { ios: false }, { supported: false, system: false, reason: 'platform', compatibilityMode: false }],
    ['iOS 18', { osVersion: 18 }, { supported: false, system: false, reason: 'os-version', compatibilityMode: false }],
    ['iOS 26 without UIGlassEffect', { hasGlassClass: false }, { supported: false, system: false, reason: 'os-version', compatibilityMode: false }],
    ['iOS 26, SDK 26', {}, { supported: true, system: true, compatibilityMode: false }],
    ['iOS 26, SDK unknown', { sdkVersion: 0 }, { supported: true, system: true, compatibilityMode: false }],
    ['iOS 26, built with SDK 18', { sdkVersion: 18 }, { supported: true, system: false, reason: 'sdk-version', compatibilityMode: false }],
    ['iOS 26, SDK 26, opted out', { optOutFlag: true }, { supported: true, system: false, reason: 'compatibility-mode', compatibilityMode: true }],
    ['iOS 26, SDK 27, opted out (iOS 26 still honors it)', { sdkVersion: 27, optOutFlag: 'YES' }, { supported: true, system: false, reason: 'compatibility-mode', compatibilityMode: true }],
    ['iOS 27, SDK 26, opted out', { osVersion: 27, optOutFlag: 1 }, { supported: true, system: false, reason: 'compatibility-mode', compatibilityMode: true }],
    ['iOS 27, SDK 27, opted out (ignored)', { osVersion: 27, sdkVersion: 27, optOutFlag: true }, { supported: true, system: true, compatibilityMode: false }],
    ['iOS 26, opt-out set to NO', { optOutFlag: 'NO' }, { supported: true, system: true, compatibilityMode: false }],
  ];
  for (const [name, input, want] of cases) {
    const got = evaluateLiquidGlass(ios(input));
    assert.deepEqual({ supported: got.supported, system: got.system, reason: got.reason, compatibilityMode: got.compatibilityMode }, { reason: undefined, ...want }, name);
  }
  assert.equal(evaluateLiquidGlass(ios({ ios: false, osVersion: 34 })).osVersion, 0, 'android reports no iOS version');
});

test('modes', () => {
  const system = { supported: true, system: true };
  const compat = { supported: true, system: false };
  const none = { supported: false, system: false };
  assert.deepEqual([resolveActive('auto', system), resolveActive('on', system), resolveActive('off', system)], [true, true, false]);
  assert.deepEqual([resolveActive('auto', compat), resolveActive('on', compat), resolveActive('off', compat)], [false, true, false]);
  assert.deepEqual([resolveActive('auto', none), resolveActive('on', none), resolveActive('off', none)], [false, false, false]);
  assert.equal(normalizeMode(true), 'on');
  assert.equal(normalizeMode(false), 'off');
  assert.equal(normalizeMode('auto'), 'auto');
  assert.throws(() => normalizeMode('yes' as any), /expected/);
});

test('controller: toggle, listeners, CSS class on root and modals', async () => {
  const systemClasses = new Set<string>();
  const fakeView = () => ({ cssClasses: new Set<string>(), restyled: 0, _onCssStateChange() { this.restyled++; } });
  const modal = fakeView();
  const root = Object.assign(fakeView(), { _getRootModalViews: () => [modal] });
  const handlers: Record<string, () => void> = {};
  mock.module('@nativescript/core', {
    namedExports: {
      Application: { launchEvent: 'launch', displayedEvent: 'displayed', on: (e: string, fn: () => void) => (handlers[e] = fn), getRootView: () => root },
      CSSUtils: { pushToSystemCssClasses: (c: string) => systemClasses.add(c), removeSystemCssClass: (c: string) => systemClasses.delete(c) },
    },
  });
  const { createLiquidGlass, LIQUID_GLASS_CLASS } = await import('../../src/liquid-glass/liquid-glass-common.ts');

  let reduce = false;
  const glass = createLiquidGlass(() => evaluateLiquidGlass(ios()), () => reduce);
  // Synced at creation because a root view exists.
  assert.equal(glass.isLiquidGlassActive(), true);
  assert.ok(root.cssClasses.has(LIQUID_GLASS_CLASS) && modal.cssClasses.has(LIQUID_GLASS_CLASS) && systemClasses.has(LIQUID_GLASS_CLASS));

  const seen: boolean[] = [];
  const stop = glass.onLiquidGlassChange((on) => seen.push(on));
  glass.setLiquidGlass(false);
  assert.equal(glass.getLiquidGlassMode(), 'off');
  assert.ok(!root.cssClasses.has(LIQUID_GLASS_CLASS) && !modal.cssClasses.has(LIQUID_GLASS_CLASS) && !systemClasses.has(LIQUID_GLASS_CLASS));
  glass.setLiquidGlass('off'); // no change, no event
  glass.setLiquidGlass('on');
  glass.setLiquidGlass('auto'); // still active: no event
  assert.deepEqual(seen, [false, true]);
  stop();
  glass.setLiquidGlass(false);
  assert.deepEqual(seen, [false, true], 'unsubscribed');

  reduce = true;
  assert.equal(glass.getLiquidGlassSupport().reduceTransparency, true, 'reduce transparency is read live');

  // Compatibility mode: auto follows the system (off), on forces glass.
  const compat = createLiquidGlass(() => evaluateLiquidGlass(ios({ optOutFlag: true })), () => false);
  assert.equal(compat.isLiquidGlassActive(), false);
  compat.setLiquidGlass(true);
  assert.equal(compat.isLiquidGlassActive(), true);
  assert.equal(compat.getLiquidGlassSupport().reason, 'compatibility-mode');
});
