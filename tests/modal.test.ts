import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IonModal, initialStop } from '../src/modal/modal-common';

function fakeModal() {
  const calls = { presented: 0, closed: 0 };
  let closed!: () => void;
  const modal = new IonModal({ content: {} as any }, (_m, onClosed) => {
    calls.presented++;
    closed = onClosed;
    return { close: () => (calls.closed++, onClosed()) };
  });
  return { modal, calls, swipeAway: () => closed() };
}

test('IonModal: dismiss role is undefined unless given, as in Ionic', async () => {
  const { modal } = fakeModal();
  await modal.present();
  assert.equal(await modal.dismiss({ id: 1 }), true);
  assert.deepEqual(await modal.onDidDismiss(), { data: { id: 1 }, role: undefined });
});

test('IonModal: a second dismiss does nothing and does not close a closed view', async () => {
  const { modal, calls } = fakeModal();
  await modal.present();
  assert.equal(modal.isOpen, true);
  await modal.dismiss(undefined, 'cancel');
  assert.equal(await modal.dismiss(), false);
  assert.equal(calls.closed, 1);
  assert.equal(modal.isOpen, false);
  await modal.present();
  assert.equal(calls.presented, 1, 'a closed modal is not presented again');
});

test('IonModal: swiped away by the user reports the backdrop role', async () => {
  const { modal, swipeAway } = fakeModal();
  await modal.present();
  swipeAway();
  assert.deepEqual(await modal.onDidDismiss(), { role: 'backdrop' });
  assert.equal(await modal.dismiss(), false);
});

test('IonModal: dismissing before present() retires it', async () => {
  const { modal, calls } = fakeModal();
  assert.equal(await modal.dismiss(), false);
  await modal.onDidDismiss();
  await modal.present();
  assert.equal(calls.presented, 0);
});

test('IonModal: content can be a factory and receives componentProps', () => {
  const view: any = {};
  const modal = new IonModal({ content: () => view, componentProps: { a: 1 } }, () => ({ close() {} }));
  assert.equal(modal.content, view);
  assert.deepEqual(view.bindingContext, { a: 1 });
  assert.equal(modal.isSheet, false);
});

test('initialStop: a valid initialBreakpoint, else the lowest non-zero breakpoint', () => {
  assert.equal(initialStop([0, 0.5, 1], 1), 1);
  assert.equal(initialStop([0, 0.5, 1]), 0.5);
  assert.equal(initialStop([0, 0.5, 1], 0), 0.5, '0 is "dismissed", not a place to open');
  assert.equal(initialStop([1, 0.25], 0.7), 0.25, 'unknown values fall back');
  assert.equal(initialStop([], 0.5), undefined);
});
