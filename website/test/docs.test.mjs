// Keeps the docs honest: every registered element is documented, and every example only uses
// elements, attributes and events that exist in the source.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { pages, propDocs } from '../content/pages.mjs';
import { pascal, toCoreXml, toVue } from '../scripts/frameworks.mjs';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const api = JSON.parse(readFileSync(join(site, 'docs', '.generated', 'api.json'), 'utf8'));
const shots = join(site, '..', 'apps', 'demo-angular', 'screenshots');

/** Angular wrappers in ionative/angular (not views, so not in src/elements.ts). */
const ANGULAR_ELEMENTS = {
  'ion-modal': ['isOpen', 'breakpoints', 'initialBreakpoint', 'handle', 'canDismiss', 'didPresent', 'didDismiss'],
  'ion-popover': ['isOpen', 'trigger', 'event', 'side', 'size', 'backdropDismiss', 'didPresent', 'didDismiss'],
  'ion-alert': ['isOpen', 'trigger', 'header', 'subHeader', 'message', 'buttons', 'inputs', 'backdropDismiss', 'didPresent', 'didDismiss'],
  'ion-action-sheet': ['isOpen', 'trigger', 'header', 'subHeader', 'buttons', 'backdropDismiss', 'didPresent', 'didDismiss'],
  'ion-toast': ['isOpen', 'trigger', 'message', 'duration', 'position', 'buttons', 'didPresent', 'didDismiss'],
  'ion-loading': ['isOpen', 'trigger', 'message', 'duration', 'spinner', 'didPresent', 'didDismiss'],
  // Directive inputs
  'ion-nav': ['root'],
  'ion-nav-link': ['component', 'componentProps', 'routerDirection'],
  'ion-virtual-list': ['items'],
};

/** NativeScript View / layout attributes every element accepts. */
const VIEW_ATTRS = new Set([
  'id', 'class', 'style', 'slot', 'row', 'col', 'rowSpan', 'colSpan', 'width', 'height', 'margin', 'padding',
  'horizontalAlignment', 'verticalAlignment', 'visibility', 'opacity', 'isEnabled', 'text', 'src', 'stretch',
  'textWrap', 'tap', 'loaded', 'unloaded', 'ios', 'md',
]);

const documentedTags = pages.flatMap((p) => p.tags);

test('every element registered in src/elements.ts has a docs page', () => {
  const missing = Object.keys(api.elements).filter((t) => !documentedTags.includes(t));
  assert.deepEqual(missing, [], `add these tags to a page in content/pages.mjs: ${missing.join(', ')}`);
});

test('each element is documented on one page only', () => {
  const dupes = documentedTags.filter((t, i) => documentedTags.indexOf(t) !== i);
  assert.deepEqual(dupes, []);
});

test('page slugs are unique and every page tag exists', () => {
  const slugs = pages.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const p of pages) for (const t of p.tags) assert.ok(api.elements[t], `${p.slug}: <${t}> is not in src/elements.ts`);
});

test('screenshots and option interfaces exist', () => {
  for (const p of pages) {
    for (const s of p.shots) {
      assert.ok(existsSync(join(shots, `ios-${s}.png`)) || existsSync(join(shots, `android-${s}.png`)), `${p.slug}: no screenshot ${s}`);
    }
    for (const o of p.options ?? []) assert.ok(api.interfaces[o], `${p.slug}: interface ${o} not found`);
  }
});

test('extraProps only add what the extractor cannot see', () => {
  for (const p of pages) {
    for (const [cls, props] of Object.entries(p.extraProps ?? {})) {
      assert.ok(api.classes[cls], `${p.slug}: extraProps for unknown class ${cls}`);
      for (const prop of props) assert.ok(!api.classes[cls].props.some((x) => x.name === prop.name), `${cls}.${prop.name} is already extracted`);
    }
  }
});

test('propDocs keys name real properties', () => {
  const all = Object.values(api.classes).flatMap((c) => c.props.map((p) => [c.name, p.name]));
  for (const key of Object.keys(propDocs)) {
    const [a, b] = key.split('.');
    const ok = b ? all.some(([c, n]) => c === a && n === b) : all.some(([, n]) => n === a);
    assert.ok(ok, `propDocs.${key} matches no property`);
  }
});

test('examples only use existing elements, attributes and events', () => {
  const tagRe = /<(ion-[\w-]+)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>/g;
  for (const p of pages) {
    for (const [, tag, attrSrc] of p.example.matchAll(tagRe)) {
      const angular = ANGULAR_ELEMENTS[tag];
      const cls = api.classes[api.elements[tag]];
      assert.ok(cls || angular, `${p.slug}: example uses unknown <${tag}>`);
      if (angular && !cls) assert.ok(p.angularOnly, `${p.slug}: <${tag}> is Angular-only; set angularOnly`);
      for (const [, raw] of attrSrc.matchAll(/([^\s=]+)(?:="[^"]*")?/g)) {
        const name = raw.replace(/^[[(]|[\])]$/g, '');
        if (VIEW_ATTRS.has(name) || angular?.includes(name)) continue;
        if (tag === 'ion-col' && /^(size|offset|push|pull)(Xs|Sm|Md|Lg|Xl)?$/.test(name)) continue;
        const known = cls && (cls.props.some((x) => x.name === name) || cls.events.includes(name) || (name === 'size' && tag === 'ion-icon'));
        assert.ok(known, `${p.slug}: <${tag}> has no attribute or event "${name}"`);
      }
    }
  }
});

test('Vue conversion keeps tags and rewrites bindings', () => {
  assert.equal(toVue('<ion-toggle [checked]="on" (ionChange)="f($event)">Wi-Fi</ion-toggle>'), '<ion-toggle :checked="on" @ionChange="f($event)">Wi-Fi</ion-toggle>');
});

test('core XML conversion uses the ion namespace, text attributes and handler names', () => {
  const xml = toCoreXml('<ion-toggle [checked]="on" (ionChange)="f($event)">Wi-Fi</ion-toggle>\n<ion-list><ion-item></ion-item></ion-list>');
  assert.match(xml, /<ion:IonToggle checked="\{\{ on \}\}" ionChange="f" text="Wi-Fi" \/>/);
  assert.match(xml, /<ion:IonList><ion:IonItem \/><\/ion:IonList>/);
  assert.equal(pascal('ion-input-password-toggle'), 'IonInputPasswordToggle');
});

test('generated pages exist for every page', () => {
  for (const p of pages) assert.ok(existsSync(join(site, 'docs', 'components', `${p.slug}.md`)), `${p.slug}.md was not generated`);
});

test('optionDocs keys name real interface fields', async () => {
  const { optionDocs } = await import('../content/pages.mjs');
  const fields = Object.values(api.interfaces).flatMap((i) => i.fields.map((f) => [i.name, f.name]));
  for (const key of Object.keys(optionDocs)) {
    const [a, b] = key.split('.');
    assert.ok(b ? fields.some(([i, f]) => i === a && f === b) : fields.some(([, f]) => f === a), `optionDocs.${key} matches no field`);
  }
});
