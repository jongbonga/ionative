import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextBreakpoint, sameValue, shouldCompleteSwipe, toAutocorrect } from '../src/common/values';

test('sameValue: primitives and order-insensitive arrays', () => {
  assert.ok(sameValue('a', 'a'));
  assert.ok(!sameValue('a', 'b'));
  assert.ok(sameValue([1, 2, 3], [3, 1, 2]));
  assert.ok(!sameValue([1, 2], [1, 2, 3]));
  assert.ok(!sameValue([1, 1, 2], [1, 2, 2]));
  assert.ok(sameValue(NaN, NaN));
});

test('toAutocorrect: Ionic 8 strings and Ionic 9 booleans', () => {
  assert.equal(toAutocorrect('on'), true);
  assert.equal(toAutocorrect('off'), false);
  assert.equal(toAutocorrect(true), true);
  assert.equal(toAutocorrect(undefined), false);
});

test('nextBreakpoint: advances and wraps', () => {
  assert.equal(nextBreakpoint([0, 0.5, 1], 0.5), 1);
  assert.equal(nextBreakpoint([0, 0.5, 1], 1), 0.5);
  assert.equal(nextBreakpoint([0.25, 0.75], 0), 0.25);
  assert.equal(nextBreakpoint([], 0.5), undefined);
});

test('shouldCompleteSwipe: distance or fling', () => {
  assert.ok(shouldCompleteSwipe(150, 360, 0));
  assert.ok(!shouldCompleteSwipe(50, 360, 100));
  assert.ok(shouldCompleteSwipe(50, 360, 1200));
  assert.ok(!shouldCompleteSwipe(10, 360, 5000));
  assert.ok(!shouldCompleteSwipe(100, 0, 0));
});
