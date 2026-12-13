import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { Application, View, fake } from './stubs/nativescript-core';
import { contrastFor, isIonColorName, resolveIonColor, withAlpha } from '../src/common/color';
import { installThemeRefresh, ionBackgroundColor, ionTextColor, isDarkMode, refreshIonTheme, styleDefault, themeColor } from '../src/common/theme';

beforeEach(() => fake.reset());

test('resolveIonColor: named colors use the Ionic defaults without the stylesheet', () => {
  const { base, contrast } = resolveIonColor(new View(), 'danger');
  assert.equal(base.hex, '#c5000f');
  assert.equal(contrast.hex, '#ffffff');
  assert.equal(resolveIonColor(new View(), undefined).base.hex, '#0054e9', 'primary by default');
});

test('resolveIonColor: CSS variables win and are inherited from a parent', () => {
  const root = new View();
  root.setCssVariable('--ion-color-primary', ' #112233 ');
  root.setCssVariable('--ion-color-primary-contrast', '#000');
  const child = root.add(new View());
  const { base, contrast } = resolveIonColor(child, 'primary');
  assert.equal(base.hex, '#112233');
  assert.equal(contrast.hex, '#000000');
});

test('resolveIonColor: a CSS variable that is not a color is ignored', () => {
  const view = new View();
  view.setCssVariable('--ion-color-primary', 'var(--missing)');
  assert.equal(resolveIonColor(view, 'primary').base.hex, '#0054e9');
});

test('resolveIonColor: literal colors get a readable contrast', () => {
  assert.equal(resolveIonColor(new View(), '#ffee00').contrast.hex, '#000000');
  assert.equal(resolveIonColor(new View(), '#220044').contrast.hex, '#ffffff');
});

test('resolveIonColor: a typo falls back instead of throwing, and warns once', () => {
  const warnings: string[] = [];
  const original = console.warn;
  console.warn = (m: string) => warnings.push(m);
  try {
    assert.equal(resolveIonColor(new View(), 'primery').base.hex, '#0054e9');
    assert.equal(resolveIonColor(new View(), 'primery', 'danger').base.hex, '#c5000f');
  } finally {
    console.warn = original;
  }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /primery/);
});

test('contrastFor, isIonColorName, withAlpha', () => {
  assert.equal(contrastFor({ r: 255, g: 255, b: 255 }), '#000000');
  assert.equal(contrastFor({ r: 0, g: 0, b: 0 }), '#ffffff');
  assert.equal(isIonColorName('tertiary'), true);
  assert.equal(isIonColorName('blue'), false);
  assert.equal(withAlpha(resolveIonColor(new View(), 'dark').base, 0.5).a, 128);
});

test('isDarkMode: the root view class decides; the system setting before there is a root', () => {
  fake.appearance = 'dark';
  assert.equal(isDarkMode(), true);
  fake.root = new View();
  assert.equal(isDarkMode(), false, 'the app forced light on its root');
  fake.root.cssClasses.add('ns-dark');
  assert.equal(isDarkMode(), true);
});

test('theme colors: variables first, then a fallback for the current mode', () => {
  const view = new View();
  assert.equal(ionTextColor(view).hex, '#000000');
  assert.equal(ionBackgroundColor(view).hex, '#ffffff');
  fake.appearance = 'dark';
  assert.equal(ionTextColor(view).hex, '#ffffff');
  assert.equal(ionBackgroundColor(view).hex, '#000000');
  view.setCssVariable('--ion-text-color', '#abcdef');
  assert.equal(ionTextColor(view).hex, '#abcdef');
  assert.equal(themeColor(view, '--nope', '#010203').hex, '#010203');
});

test('styleDefault: fills an unset value, follows its own value, never replaces the app\'s', () => {
  const view: any = new View();
  styleDefault(view, 'backgroundColor', 'light');
  assert.equal(view.style.backgroundColor, 'light');
  styleDefault(view, 'backgroundColor', 'dark');
  assert.equal(view.style.backgroundColor, 'dark', 'its own default is updated');
  view.style.backgroundColor = 'app';
  styleDefault(view, 'backgroundColor', 'light');
  assert.equal(view.style.backgroundColor, 'app', 'the app value stays');
});

test('refreshIonTheme: every component in the tree and in open modals re-styles; one failure does not stop the rest', () => {
  const seen: string[] = [];
  const component = (name: string, fail = false) =>
    Object.assign(new View(), {
      refreshIonStyle() {
        if (fail) throw new Error('bad');
        seen.push(name);
      },
    });
  const root: any = component('root');
  const page = root.add(new View());
  page.add(component('button'));
  page.add(component('broken', true));
  page.add(component('item'));
  const modal = component('modal');
  modal.add(component('modal-child'));
  root._getRootModalViews = () => [modal];
  const original = console.error;
  console.error = () => {};
  try {
    refreshIonTheme(root);
  } finally {
    console.error = original;
  }
  assert.deepEqual(seen, ['root', 'button', 'item', 'modal', 'modal-child']);
});

test('installThemeRefresh: a system appearance change refreshes the app once per change', async () => {
  let refreshed = 0;
  fake.root = Object.assign(new View(), { refreshIonStyle: () => refreshed++ });
  installThemeRefresh();
  installThemeRefresh();
  fake.emit(Application.systemAppearanceChangedEvent);
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(refreshed, 1);
});
