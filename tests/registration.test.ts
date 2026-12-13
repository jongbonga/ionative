import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeElementName, planRegistrations } from '../src/common/registration.ts';

const A = class A {};
const B = class B {};
const H = class H {};

test('normalizes like NativeScript Vue and React NativeScript', () => {
  assert.equal(normalizeElementName('ion-progress-bar'), 'ionprogressbar');
  assert.equal(normalizeElementName('IonProgressBar'), 'ionprogressbar');
});

test('keeps one entry per normalized name, PascalCase wins', () => {
  const plan = planRegistrations({ 'ion-button': A, IonButton: A, IonToggle: B, 'ion-toggle': B });
  assert.deepEqual(plan.map((p) => p.name).sort(), ['IonButton', 'IonToggle']);
});

test('PascalCase wins regardless of key order', () => {
  assert.equal(planRegistrations({ IonButton: A, 'ion-button': A })[0].name, 'IonButton');
  assert.equal(planRegistrations({ 'ion-button': A, IonButton: A })[0].name, 'IonButton');
});

test('no two planned names collide after normalization', () => {
  const plan = planRegistrations({ IonA: A, 'ion-a': A, IonB: B, 'ion-b': B, IonHeader: H, 'ion-header': H });
  const keys = plan.map((p) => normalizeElementName(p.name));
  assert.equal(new Set(keys).size, keys.length);
});

test('header, toolbar and menu attach to the page, not to their parent', () => {
  const plan = planRegistrations({ IonHeader: H, IonToolbar: H, IonMenu: H, IonButton: A });
  const skip = Object.fromEntries(plan.map((p) => [p.name, !!p.meta.skipAddToDom]));
  assert.deepEqual(skip, { IonHeader: true, IonToolbar: true, IonMenu: true, IonButton: false });
});

test('keeps the view class reference', () => {
  assert.equal(planRegistrations({ IonButton: A })[0].view, A);
});
