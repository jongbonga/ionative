import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DeclarativeOverlay } from '../src/common/declarative';
import { IonOverlay } from '../src/common/overlay';

const tick = () => new Promise((r) => setTimeout(r, 0));

/** An IonOverlay whose native side is a counter; `create` can be held open to simulate slow creation. */
function harness() {
  const log: string[] = [];
  const shown: IonOverlay[] = [];
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  const make = () =>
    new IonOverlay({}, (o) => {
      shown.push(o);
      return () => o.finish();
    });
  const state = new DeclarativeOverlay<IonOverlay>({
    didPresent: () => log.push('didPresent'),
    didDismiss: (r) => log.push(`didDismiss:${r.role}`),
  });
  return { log, shown, state, make, release, held };
}

test('present then dismiss emits didPresent and didDismiss', async () => {
  const { log, shown, state, make } = harness();
  const done = state.present(async () => make());
  await tick();
  assert.equal(shown.length, 1);
  assert.equal(state.isOpen, true);
  assert.equal(await state.dismiss(undefined, 'done'), true);
  await done;
  assert.deepEqual(log, ['didPresent', 'didDismiss:done']);
  assert.equal(state.isOpen, false);
});

test('isOpen going false while the overlay is being created: it is never shown', async () => {
  const { log, shown, state, make, release, held } = harness();
  const done = state.present(async () => (await held, make()));
  await state.dismiss();
  release();
  await done;
  assert.equal(shown.length, 0, 'never presented');
  assert.deepEqual(log, []);
  assert.equal(state.isOpen, false);
});

test('present twice while creating builds one overlay', async () => {
  const { shown, state, make, release, held } = harness();
  let created = 0;
  const create = async () => (created++, await held, make());
  void state.present(create);
  void state.present(create);
  release();
  await tick();
  assert.equal(created, 1);
  assert.equal(shown.length, 1);
});

test('destroy closes what is open and emits nothing afterwards', async () => {
  const { log, shown, state, make } = harness();
  const done = state.present(async () => make());
  await tick();
  state.destroy();
  await done;
  assert.equal(shown.length, 1);
  assert.deepEqual(await shown[0].onDidDismiss(), { data: undefined, role: undefined });
  assert.deepEqual(log, ['didPresent'], 'no didDismiss after destroy');
  await state.present(async () => make());
  assert.equal(shown.length, 1, 'a destroyed host presents nothing');
});

test('it can be opened again after it was dismissed', async () => {
  const { shown, state, make } = harness();
  const first = state.present(async () => make());
  await tick();
  await state.dismiss();
  await first;
  void state.present(async () => make());
  await tick();
  assert.equal(shown.length, 2);
});

test('a failing create leaves it closed and able to retry', async () => {
  const { shown, state, make } = harness();
  await assert.rejects(state.present(async () => Promise.reject(new Error('boom'))));
  assert.equal(state.isOpen, false);
  void state.present(async () => make());
  await tick();
  assert.equal(shown.length, 1);
});
