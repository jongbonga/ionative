import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IonOverlay, deferUntil, toButtons, transitionGate } from '../src/common/overlay';
import { alertValues } from '../src/overlay/overlay-common';

/** A presenter that records calls and lets the test finish the overlay. */
function fakePresenter() {
  const calls = { presented: 0, closed: 0 };
  let overlay!: IonOverlay;
  const presenter = (o: IonOverlay) => {
    overlay = o;
    calls.presented++;
    return () => {
      calls.closed++;
      o.finish();
    };
  };
  return { calls, presenter, finish: (r?: any) => overlay.finish(r) };
}

test('IonOverlay: present, dismiss with data and role, onDidDismiss resolves once', async () => {
  const { calls, presenter } = fakePresenter();
  const overlay = new IonOverlay({}, presenter);
  await overlay.present();
  await overlay.present();
  assert.equal(calls.presented, 1, 'presented once');
  assert.equal(await overlay.dismiss('x', 'confirm'), true);
  assert.deepEqual(await overlay.onDidDismiss(), { data: 'x', role: 'confirm' });
  assert.equal(await overlay.dismiss(), false, 'nothing left to dismiss');
  assert.equal(calls.closed, 1);
});

test('IonOverlay: closed by the user (no dismiss call) reports the backdrop role', async () => {
  const { presenter, finish } = fakePresenter();
  const overlay = new IonOverlay({}, presenter);
  await overlay.present();
  finish();
  assert.deepEqual(await overlay.onDidDismiss(), { role: 'backdrop' });
});

test('IonOverlay: dismissing before present() retires it and resolves onDidDismiss', async () => {
  const { calls, presenter } = fakePresenter();
  const overlay = new IonOverlay({}, presenter);
  assert.equal(await overlay.dismiss(undefined, 'cancel'), false);
  assert.deepEqual(await overlay.onDidDismiss(), { data: undefined, role: 'cancel' });
  await overlay.present();
  assert.equal(calls.presented, 0, 'a retired overlay is never shown');
});

test('IonOverlay.press: a handler returning false keeps the overlay open', async () => {
  const { calls, presenter } = fakePresenter();
  const overlay = new IonOverlay({}, presenter);
  await overlay.present();
  await overlay.press({ text: 'Stay', handler: () => false });
  assert.equal(calls.closed, 0);
  await overlay.press({ text: 'Go', role: 'destructive', data: 7, handler: async () => {} });
  assert.deepEqual(await overlay.onDidDismiss(), { data: 7, role: 'destructive' });
});

test('transitionGate: a close during the presentation runs when it ends, once', () => {
  let dismissed = 0;
  const gate = transitionGate(() => dismissed++);
  gate.close();
  assert.equal(dismissed, 0, 'held while presenting');
  gate.presented();
  assert.equal(dismissed, 1);
  gate.close();
  gate.presented();
  assert.equal(dismissed, 1, 'never twice');
});

test('transitionGate: a close after the presentation runs at once', () => {
  let dismissed = 0;
  const gate = transitionGate(() => dismissed++);
  gate.presented();
  assert.equal(dismissed, 0);
  gate.close();
  assert.equal(dismissed, 1);
});

test('deferUntil: presents when ready and closes what it presented', () => {
  let run!: (present: () => () => void) => void;
  const log: string[] = [];
  const close = deferUntil(
    (r) => ((run = r), () => log.push('unsubscribed')),
    () => log.push('cancelled'),
  );
  run(() => (log.push('presented'), () => log.push('closed')));
  run(() => (log.push('presented again'), () => {}));
  close();
  close();
  assert.deepEqual(log, ['presented', 'closed']);
});

test('deferUntil: closing while waiting cancels and never presents', () => {
  let run!: (present: () => () => void) => void;
  const log: string[] = [];
  const close = deferUntil(
    (r) => ((run = r), () => log.push('unsubscribed')),
    () => log.push('cancelled'),
  );
  close();
  run(() => (log.push('presented'), () => {}));
  assert.deepEqual(log, ['unsubscribed', 'cancelled']);
});

test('toButtons: strings become buttons', () => {
  assert.deepEqual(toButtons(['OK', { text: 'No', role: 'cancel' }]), [{ text: 'OK' }, { text: 'No', role: 'cancel' }]);
  assert.deepEqual(toButtons(), []);
});

test('alertValues: radio, checkbox and text inputs, as Ionic reports them', () => {
  assert.equal(alertValues([{ type: 'radio', value: 'a' }, { type: 'radio', value: 'b' }], [], [false, true]), 'b');
  assert.deepEqual(alertValues([{ type: 'checkbox', value: 1 }, { type: 'checkbox', value: 2 }], [], [true, true]), [1, 2]);
  assert.deepEqual(alertValues([{ name: 'user' }, {}], ['ann'], []), { user: 'ann', 1: '' });
  assert.equal(alertValues([], [], []), undefined);
});
