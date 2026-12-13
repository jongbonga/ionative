import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LruCache } from '../src/common/lru';
import { iconLabel, nudgeKnob, spokenNumber } from '../src/common/a11y';
import { activeBreakpoints } from '../src/grid/breakpoints';

test('LruCache: evicts the least recently used entry past its size', () => {
  const cache = new LruCache<string, number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1, 'reading a makes b the oldest');
  cache.set('c', 3);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('c'), 3);
  assert.equal(cache.size, 2);
});

test('LruCache: setting an existing key replaces it without growing', () => {
  const cache = new LruCache<string, number>(2);
  cache.set('a', 1);
  cache.set('a', 2);
  cache.set('b', 3);
  assert.equal(cache.size, 2);
  assert.equal(cache.get('a'), 2);
});

test('LruCache: stores falsy values', () => {
  const cache = new LruCache<string, number>(1);
  cache.set('zero', 0);
  assert.equal(cache.get('zero'), 0);
});

test('iconLabel: a spoken name from an Ionicon name', () => {
  assert.equal(iconLabel('add'), 'add');
  assert.equal(iconLabel('add-circle-outline'), 'add circle');
  assert.equal(iconLabel('heart-sharp'), 'heart');
  assert.equal(iconLabel('logo-github'), 'github');
});

test('iconLabel: nothing for SVG data, icon objects or empty values', () => {
  assert.equal(iconLabel('data:image/svg+xml;utf8,<svg/>'), undefined);
  assert.equal(iconLabel('<svg></svg>'), undefined);
  assert.equal(iconLabel({ ios: 'add', md: 'add-sharp' }), undefined);
  assert.equal(iconLabel(undefined), undefined);
  assert.equal(iconLabel(''), undefined);
});

test('spokenNumber: no floating point noise', () => {
  assert.equal(spokenNumber(0.1 + 0.2), '0.3');
  assert.equal(spokenNumber(20), '20');
});

test('nudgeKnob: moves by the step, or a tenth of the range for fine steps', () => {
  assert.equal(nudgeKnob(0.5, 1, 0, 100, 25), 0.75);
  assert.equal(nudgeKnob(0.5, -1, 0, 100, 1), 0.4);
  assert.equal(nudgeKnob(0.5, 1, 0, 100, 0), 0.6, 'no step: a tenth');
  assert.equal(nudgeKnob(0.5, 1, 0, 10, 3), 0.8, 'a coarse step is used as it is');
});

test('nudgeKnob: stays within the track and survives an empty range', () => {
  assert.equal(nudgeKnob(0.95, 1, 0, 100, 10), 1);
  assert.equal(nudgeKnob(0.05, -1, 0, 100, 10), 0);
  assert.equal(nudgeKnob(0.5, 1, 5, 5, 1), 0.5);
});

test('activeBreakpoints: Ionic breakpoints for a window width, widest first', () => {
  assert.deepEqual(activeBreakpoints(375), ['Xs']);
  assert.deepEqual(activeBreakpoints(576), ['Sm', 'Xs']);
  assert.deepEqual(activeBreakpoints(1024), ['Lg', 'Md', 'Sm', 'Xs']);
  assert.deepEqual(activeBreakpoints(1400)[0], 'Xl');
});
