// Reads the library's TypeScript sources and writes docs/.generated/api.json: for every element
// registered in src/elements.ts, its properties (NativeScript `Property` registrations, `declare`d
// fields, public accessors), events and public methods, inherited members included.
//
// Only the syntax tree is used (no type checking), so it runs without NativeScript installed.
import ts from 'typescript';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const repoRoot = join(here, '..', '..');
const srcDir = join(repoRoot, 'src');
const outFile = join(here, '..', 'docs', '.generated', 'api.json');

/** NativeScript / framework members that every view has: not part of the Ionic API surface. */
const IGNORED_MEMBERS = new Set([
  'constructor', 'initNativeView', 'disposeNativeView', 'createNativeView', 'onLoaded', 'onUnloaded',
  'refreshIonStyle', 'applyNativeStyle', 'onLayout', 'onMeasure', 'layoutRow', 'syncChecked',
  '_addChildFromBuilder', 'eachChildView', 'nativeViewProtected', 'ios', 'android',
]);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.ts') ? [path] : [];
  });
}

function platformOf(file) {
  if (/\.ios\.ts$/.test(file)) return 'ios';
  if (/\.android\.ts$/.test(file)) return 'android';
  return undefined;
}

function jsDocOf(node, sf) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);
  const doc = docs.at(-1);
  if (!doc) return { text: '', internal: false };
  const text = typeof doc.comment === 'string' ? doc.comment : ts.getTextOfJSDocComment(doc.comment) ?? '';
  const internal = (doc.tags ?? []).some((t) => ['internal', 'hidden', 'private'].includes(t.tagName.text));
  return { text: text.replace(/\s+/g, ' ').trim(), internal };
}

function nameOf(node) {
  return node.name && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) ? node.name.text : undefined;
}

function isPublic(node) {
  const mods = ts.getCombinedModifierFlags(node);
  if (mods & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected | ts.ModifierFlags.Static)) return false;
  const name = nameOf(node);
  return !!name && !name.startsWith('_') && !(node.name && ts.isPrivateIdentifier(node.name));
}

function literalText(node, sf) {
  if (!node) return undefined;
  if (ts.isStringLiteralLike(node)) return JSON.stringify(node.text);
  return node.getText(sf);
}

/** Class name → { file, platform, extends, doc, cssType, members, events, registrations } */
const classes = new Map();
/** Variable name (per file) → Property options, for `const p = new Property(...); p.register(X)`. */
const pending = [];
/** Classes declared in each file, to give native delegates' events to their element. */
const fileClasses = [];
/** Interface name → fields (overlay options and friends). */
const interfaces = new Map();
/** Type alias name → its definition, to show `'solid' | 'outline'` in place of `IonButtonFill`. */
const typeAliases = new Map();

function classEntry(name) {
  if (!classes.has(name)) classes.set(name, { name, members: new Map(), events: new Set(), registrations: [], sources: [] });
  return classes.get(name);
}

function readPropertyCall(newExpr, sf) {
  // new Property<Owner, Type>({ name: 'x', defaultValue: ... })
  const ctor = newExpr.expression.getText(sf);
  if (!/^(Property|CssProperty|InheritedProperty|InheritedCssProperty|ShorthandProperty)$/.test(ctor)) return undefined;
  const typeArg = newExpr.typeArguments?.[1]?.getText(sf);
  const opts = newExpr.arguments?.[0];
  if (!opts || !ts.isObjectLiteralExpression(opts)) return undefined;
  const get = (key) => opts.properties.find((p) => ts.isPropertyAssignment(p) && nameOf(p) === key);
  const nameProp = get('name');
  if (!nameProp || !ts.isStringLiteralLike(nameProp.initializer)) return undefined;
  const converter = get('valueConverter')?.initializer.getText(sf);
  let type = typeArg;
  if (!type && converter === 'booleanConverter') type = 'boolean';
  return {
    name: nameProp.initializer.text,
    type: type ?? 'string',
    default: literalText(get('defaultValue')?.initializer, sf),
    css: ctor.includes('Css'),
  };
}

function collectEvents(node, sf, into, foreign) {
  const visit = (n) => {
    // notify({ eventName: 'ionFoo' }) and helper calls such as emit(this, 'ionFoo')
    if (ts.isStringLiteralLike(n) && /^ion[A-Z]\w+$/.test(n.text)) {
      const parent = n.parent;
      const call = ts.isCallExpression(parent) ? parent : undefined;
      const listening = call && ts.isPropertyAccessExpression(call.expression) && ['on', 'off', 'once', 'addEventListener', 'removeEventListener'].includes(call.expression.name.text) && call.arguments[0] === n;
      const comparing = ts.isBinaryExpression(parent) || ts.isCaseClause(parent);
      // `options.notify({ eventName })`: raised on another view; placed after parsing (see below).
      const notifyCall = ts.findAncestor(n, (a) => ts.isCallExpression(a) && ts.isPropertyAccessExpression(a.expression) && a.expression.name.text === 'notify');
      const receiver = notifyCall?.expression.expression.getText(sf);
      if (foreign && receiver && receiver !== 'this') foreign.add(n.text);
      else if (!listening && !comparing) into.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
}

for (const file of walk(srcDir)) {
  if (file.includes(`${join('src', 'angular')}`)) continue;
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const platform = platformOf(file);
  const rel = relative(repoRoot, file);
  const vars = new Map();
  const classesHere = [];

  const visit = (node) => {
    if (ts.isClassDeclaration(node) && node.name) {
      classesHere.push(node.name.text);
      const entry = classEntry(node.name.text);
      entry.sources.push(rel);
      const ext = node.heritageClauses?.find((h) => h.token === ts.SyntaxKind.ExtendsKeyword)?.types[0];
      // `.d.ts` stubs and platform files repeat the class: keep the first `extends` / doc we see.
      if (ext && !entry.extends) entry.extends = ext.expression.getText(sf);
      const doc = jsDocOf(node, sf);
      if (doc.text && (!entry.doc || !platform)) entry.doc = doc.text;
      const cssType = ts.getDecorators?.(node)?.map((d) => d.getText(sf)).find((d) => d.startsWith('@CSSType'));
      if (cssType) entry.cssType = cssType.match(/'([^']+)'/)?.[1];
      for (const m of node.members) {
        const name = nameOf(m);
        if (!name || IGNORED_MEMBERS.has(name) || !isPublic(m)) continue;
        const { text, internal } = jsDocOf(m, sf);
        if (internal) continue;
        const prev = entry.members.get(name);
        let kind;
        let type;
        if (ts.isPropertyDeclaration(m)) {
          if (ts.getCombinedModifierFlags(m) & ts.ModifierFlags.Readonly && !m.type) continue;
          kind = 'prop';
          type = m.type?.getText(sf) ?? (m.initializer ? literalKind(m.initializer) : undefined);
        } else if (ts.isGetAccessorDeclaration(m) || ts.isSetAccessorDeclaration(m)) {
          kind = 'prop';
          type = ts.isGetAccessorDeclaration(m) ? m.type?.getText(sf) : m.parameters[0]?.type?.getText(sf);
          if (ts.isSetAccessorDeclaration(m)) entry.members.set(name, { ...(prev ?? {}), writable: true });
        } else if (ts.isMethodDeclaration(m)) {
          if (ts.getCombinedModifierFlags(m) & ts.ModifierFlags.Abstract) continue;
          kind = 'method';
          const params = m.parameters.map((p) => p.getText(sf).replace(/\s+/g, ' ')).join(', ');
          type = `(${params})${m.type ? ': ' + m.type.getText(sf).replace(/\s+/g, ' ') : ''}`;
        } else continue;
        const cur = entry.members.get(name) ?? {};
        entry.members.set(name, {
          ...cur,
          name,
          kind: cur.kind ?? kind,
          type: cur.type ?? type,
          doc: cur.doc || text,
          platforms: platform ? [...new Set([...(cur.platforms ?? []), platform])] : cur.platformsShared ? cur.platforms : undefined,
          platformsShared: cur.platformsShared || !platform,
          writable: cur.writable || ts.isPropertyDeclaration(m),
        });
      }
      collectEvents(node, sf, entry.events, (entry.foreignEvents ??= new Set()));
    }

    if (ts.isTypeAliasDeclaration(node) && !typeAliases.has(node.name.text)) {
      typeAliases.set(node.name.text, node.type.getText(sf).replace(/\s+/g, ' '));
    }

    if (ts.isInterfaceDeclaration(node) && !platform && !interfaces.has(node.name.text)) {
      interfaces.set(node.name.text, {
        name: node.name.text,
        doc: jsDocOf(node, sf).text,
        source: rel,
        fields: node.members.filter(ts.isPropertySignature).map((m) => ({
          name: nameOf(m),
          type: m.type?.getText(sf).replace(/\s+/g, ' ') ?? 'any',
          optional: !!m.questionToken,
          doc: jsDocOf(m, sf).text,
        })),
      });
    }

    if (ts.isVariableDeclaration(node) && node.initializer && ts.isNewExpression(node.initializer) && ts.isIdentifier(node.name)) {
      const info = readPropertyCall(node.initializer, sf);
      if (info) vars.set(node.name.text, info);
    }

    // new Property({...}).register(Owner)   |   someProperty.register(Owner)
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'register' && node.arguments.length === 1) {
      const target = node.arguments[0].getText(sf);
      const recv = node.expression.expression;
      let info;
      if (ts.isNewExpression(recv)) info = readPropertyCall(recv, sf);
      else if (ts.isIdentifier(recv)) {
        if (vars.has(recv.text)) info = vars.get(recv.text);
        else pending.push({ varName: recv.text, target });
      }
      if (info) classEntry(target).registrations.push({ ...info, doc: jsDocOf(ts.findAncestor(node, ts.isExpressionStatement) ?? node, sf).text });
    }

    // makeIonColorProperty(Owner): Ionic's `color` attribute
    if (ts.isCallExpression(node) && node.expression.getText(sf) === 'makeIonColorProperty' && node.arguments[0]) {
      classEntry(node.arguments[0].getText(sf)).registrations.push({
        name: 'color',
        type: 'string',
        default: undefined,
        doc: 'Ionic color name (`primary`, `danger`...) or any CSS color. Read from the `--ion-color-*` variables.',
      });
    }

    // Events emitted from module-level helpers (e.g. `emit(view, 'ionRefresh')`) are attributed by
    // the helper's callers, which pass the literal: covered by collectEvents on the class body.
    ts.forEachChild(node, visit);
  };
  visit(sf);
  fileClasses.push(classesHere);
}

for (const p of pending) console.warn(`extract-api: ${p.varName}.register(${p.target}) not resolved (property declared in another file?)`);

function literalKind(init) {
  if (ts.isStringLiteralLike(init)) return 'string';
  if (ts.isNumericLiteral(init)) return 'number';
  if (init.kind === ts.SyntaxKind.TrueKeyword || init.kind === ts.SyntaxKind.FalseKeyword) return 'boolean';
  return undefined;
}

// Parse src/elements.ts: tag → class.
const elementsSrc = readFileSync(join(srcDir, 'elements.ts'), 'utf8');
const elements = {};
for (const m of elementsSrc.matchAll(/^\s*'([a-z-]+)':\s*(\w+),/gm)) elements[m[1]] = m[2];

// Native delegates and targets (UISearchBarDelegate...) raise their element's events: when a file
// declares exactly one class of an element's inheritance chain, it gets the helpers' events.
const chainClasses = new Set();
for (const cls of new Set(Object.values(elements))) {
  for (let c = cls; c && classes.has(c) && !chainClasses.has(c); c = classes.get(c).extends?.replace(/<.*$/, '')) chainClasses.add(c);
}
// Events notified on another view go to the class of the same file whose doc names them.
for (const names of fileClasses) {
  for (const n of names) {
    for (const e of classes.get(n).foreignEvents ?? []) {
      const owners = names.filter((o) => classes.get(o).doc?.includes(`\`${e}\``));
      for (const o of owners.length ? owners : [n]) classes.get(o).events.add(e);
    }
  }
}
for (const names of fileClasses) {
  const owners = names.filter((n) => chainClasses.has(n));
  if (owners.length !== 1) continue;
  for (const helper of names.filter((n) => !chainClasses.has(n))) for (const e of classes.get(helper).events) classes.get(owners[0]).events.add(e);
}

/** Merge a class with its ancestors (child wins). */
function resolve(name, seen = new Set()) {
  const entry = classes.get(name);
  if (!entry || seen.has(name)) return { props: new Map(), methods: new Map(), events: new Set(), chain: [] };
  seen.add(name);
  const base = entry.extends ? resolve(entry.extends.replace(/<.*$/, ''), seen) : { props: new Map(), methods: new Map(), events: new Set(), chain: [] };
  const props = new Map(base.props);
  const methods = new Map(base.methods);
  for (const r of entry.registrations) {
    props.set(r.name, { name: r.name, type: r.type, default: r.default, doc: r.doc || props.get(r.name)?.doc || entry.members.get(r.name)?.doc || '', from: name, registered: true });
  }
  for (const m of entry.members.values()) {
    if (m.kind === 'method') {
      methods.set(m.name, { name: m.name, signature: m.type, doc: m.doc, from: name, platforms: m.platformsShared ? undefined : m.platforms });
    } else if (m.writable) {
      const prev = props.get(m.name);
      props.set(m.name, {
        name: m.name,
        type: prev?.type && prev.type !== 'string' ? prev.type : m.type ?? prev?.type,
        default: prev?.default,
        doc: m.doc || prev?.doc || '',
        from: prev?.from ?? name,
        registered: prev?.registered,
        platforms: m.platformsShared ? undefined : m.platforms,
      });
    }
  }
  const events = new Set([...base.events, ...entry.events]);
  const external = entry.extends && !classes.has(entry.extends.replace(/<.*$/, '')) ? entry.extends : undefined;
  return { props, methods, events, chain: [...base.chain, name], external: external ?? base.external, doc: entry.doc || base.doc, cssType: entry.cssType ?? base.cssType, sources: [...(base.sources ?? []), ...entry.sources] };
}

const api = { elements, classes: {}, typeAliases: Object.fromEntries([...typeAliases].sort()), interfaces: Object.fromEntries([...interfaces].sort(([a], [b]) => a.localeCompare(b))) };
for (const cls of new Set(Object.values(elements))) {
  const r = resolve(cls);
  if (!r.chain.length) throw new Error(`elements.ts lists ${cls}, but no class ${cls} was found in src/`);
  const sortByName = (a, b) => a.name.localeCompare(b.name);
  api.classes[cls] = {
    name: cls,
    tags: Object.entries(elements).filter(([, c]) => c === cls).map(([t]) => t),
    doc: r.doc ?? '',
    cssType: r.cssType,
    extends: r.external,
    chain: r.chain,
    sources: [...new Set(r.sources)].sort(),
    props: [...r.props.values()].sort(sortByName),
    methods: [...r.methods.values()].sort(sortByName),
    events: [...r.events].sort(),
  };
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(api, null, 2) + '\n');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`api.json: ${Object.keys(api.classes).length} classes, ${Object.keys(elements).length} tags`);
}
export { api };
