import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WeakRegistry } from '../src/common/weak-registry';
import { formatIso, parseIso } from '../src/datetime/datetime-common';

test('WeakRegistry: add once, delete, keep insertion order', () => {
  const registry = new WeakRegistry<{ id: number }>();
  const a = { id: 1 };
  const b = { id: 2 };
  registry.add(a);
  registry.add(b);
  registry.add(a);
  assert.deepEqual(registry.values(), [a, b]);
  registry.delete(a);
  registry.delete({ id: 3 });
  assert.deepEqual(registry.values(), [b]);
});

test('WeakRegistry: does not keep its items alive', { skip: typeof globalThis.gc !== 'function' && 'run node with --expose-gc' }, async () => {
  const registry = new WeakRegistry<object>();
  const kept = {};
  registry.add(kept);
  (() => registry.add({ big: new Array(1000).fill(0) }))();
  for (let i = 0; i < 10 && registry.values().length > 1; i++) {
    await new Promise((r) => setTimeout(r, 0));
    globalThis.gc!();
  }
  assert.deepEqual(registry.values(), [kept]);
});

test('parseIso: Ionic value formats', () => {
  const at = (d?: Date) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()];
  assert.deepEqual(at(parseIso('2026-05-01')), [2026, 5, 1, 0, 0]);
  assert.deepEqual(at(parseIso('2026-05')), [2026, 5, 1, 0, 0]);
  assert.deepEqual(at(parseIso('2026-05-01T09:30')), [2026, 5, 1, 9, 30]);
  assert.deepEqual(at(parseIso('09:30'))?.slice(3), [9, 30]);
  assert.equal(parseIso(undefined), undefined);
  assert.equal(parseIso('not a date'), undefined);
});

test('parseIso: time zones are ignored, as in Ionic (wall-clock time)', () => {
  const at = (d?: Date) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()];
  assert.deepEqual(at(parseIso('2026-05-01T09:30:00Z')), [2026, 5, 1, 9, 30]);
  assert.deepEqual(at(parseIso('2026-05-01T09:30:00+05:30')), [2026, 5, 1, 9, 30]);
  assert.deepEqual(at(parseIso('2026-05-01T23:30:00-0800')), [2026, 5, 1, 23, 30]);
  assert.deepEqual(at(parseIso('2026-12-01')), [2026, 12, 1, 0, 0], 'a date ending in -01 is not an offset');
});

test('formatIso round-trips through parseIso', () => {
  const d = new Date(2026, 4, 1, 9, 5);
  for (const p of ['date', 'time', 'date-time', 'month-year', 'month', 'year'] as const) {
    const again = parseIso(formatIso(d, p));
    assert.ok(again, `${p}: ${formatIso(d, p)}`);
  }
  assert.equal(formatIso(d, 'date'), '2026-05-01');
});
