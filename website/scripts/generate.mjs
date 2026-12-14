// Writes the component pages (docs/components/*.md), the sidebar and the screenshot images from
// content/pages.mjs + docs/.generated/api.json. Run after extract-api.mjs (npm run generate).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, eventDocs, optionDocs, pages, propDocs, publicMethods } from '../content/pages.mjs';
import { toCoreXml, toVue } from './frameworks.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '..');
const docs = join(site, 'docs');
const repoRoot = join(site, '..');
const shotsSrc = join(repoRoot, 'apps', 'demo-angular', 'screenshots');
const shotsOut = join(docs, 'public', 'screenshots');
const api = JSON.parse(readFileSync(join(docs, '.generated', 'api.json'), 'utf8'));

export const REPO_URL = 'https://github.com/jongbonga/ionative';
const SOURCE_BRANCH = process.env.DOCS_SOURCE_BRANCH || 'main';

/** Members that exist for the plumbing between views, not for app code. */
const HIDDEN_PROPS = new Set(['ionColor', 'field', 'buttons', 'bar', 'tabs', 'toolbar', 'options', 'content', 'onComplete', 'passwordToggle', 'badge']);

// ─── markdown helpers ──────────────────────────────────────────────────────────

/** Escape text for a table cell, leaving `code spans` alone (Vue would read `{{` and `<x>` outside them). */
function cell(text = '') {
  return text
    .split(/(`[^`]*`)/)
    .map((part, i) => (i % 2 ? part.replace(/\|/g, '\\|') : part.replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/\{\{/g, '&#123;&#123;')))
    .join('')
    .replace(/\n/g, ' ');
}
const code = (text) => (text ? '`' + String(text).replace(/\s+/g, ' ').replace(/\|/g, '\\|') + '`' : '');

function table(head, rows) {
  if (!rows.length) return '';
  return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n') + '\n';
}

// ─── screenshots ───────────────────────────────────────────────────────────────

/** `name` → { ios, android } web paths, resized to webp for the site. */
async function buildScreenshots() {
  const found = new Map();
  if (!existsSync(shotsSrc)) return found;
  const files = readdirSync(shotsSrc).filter((f) => f.endsWith('.png'));
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    sharp = undefined; // fall back to the original PNGs
  }
  mkdirSync(shotsOut, { recursive: true });
  await Promise.all(
    files.map(async (file) => {
      const [, platform, name] = file.match(/^(ios|android)-(.+)\.png$/) ?? [];
      if (!platform) return;
      const outName = sharp ? file.replace(/\.png$/, '.webp') : file;
      const out = join(shotsOut, outName);
      if (!existsSync(out)) {
        if (sharp) await sharp(join(shotsSrc, file)).resize({ width: 540, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
        else writeFileSync(out, readFileSync(join(shotsSrc, file)));
      }
      found.set(name, { ...(found.get(name) ?? {}), [platform]: `/screenshots/${outName}` });
    }),
  );
  return found;
}

function screenshotBlock(page, shots) {
  const items = page.shots.flatMap((name) => {
    const s = shots.get(name);
    if (!s) throw new Error(`${page.slug}: screenshot "${name}" not found in apps/demo-angular/screenshots`);
    return [
      s.ios && `  <figure><img src="${s.ios}" alt="${page.title} on iOS (${name})" loading="lazy"><figcaption>iOS</figcaption></figure>`,
      s.android && `  <figure><img src="${s.android}" alt="${page.title} on Android (${name})" loading="lazy"><figcaption>Android</figcaption></figure>`,
    ].filter(Boolean);
  });
  if (!items.length) return '';
  return `## Screenshots\n\n<div class="shots">\n${items.join('\n')}\n</div>\n\n<p class="shots-note">From the <a href="${REPO_URL}/tree/${SOURCE_BRANCH}/apps/demo-angular">demo app</a> on the iOS simulator and the Android emulator.</p>\n`;
}

// ─── API sections ──────────────────────────────────────────────────────────────

function propsTable(cls, extra = []) {
  const rows = cls.props
    .filter((p) => !HIDDEN_PROPS.has(p.name) && !/^Set by /.test(p.doc ?? '') && !/read, not added/.test(p.doc ?? ''))
    .map((p) => ({ ...p, platforms: p.platforms }))
    .concat(extra.map((p) => ({ ...p, from: cls.name })));
  return table(
    ['Property', 'Type', 'Default', 'Description'],
    rows.map((p) => [
      `\`${p.name}\`` + (p.platforms ? ` <Badge type="info" text="${p.platforms.join(', ')}" />` : ''),
      code(expandType(p.type ?? '')),
      p.default !== undefined && p.default !== '""' && p.default !== 'undefined' ? code(p.default) : '',
      cell(p.doc || propDocs[`${cls.name}.${p.name}`] || propDocs[p.name] || ''),
    ]),
  );
}

/** `IonButtonFill` → `'solid' | 'outline' | 'clear' | 'default'` when it is a union of literals. */
function expandType(type) {
  const alias = api.typeAliases[type];
  return alias && /^('[^']*'\s*\|?\s*)+$/.test(alias) ? alias : type;
}

function eventsTable(cls, page) {
  return table(
    ['Event', 'Description'],
    cls.events.map((e) => [`\`${e}\``, cell(page.events?.[e] ?? eventDocs[e] ?? '')]),
  );
}

function methodsTable(cls) {
  const methods = cls.methods.filter((m) => publicMethods.has(m.name));
  return table(
    ['Method', 'Description'],
    methods.map((m) => [code(m.name + m.signature.replace(/: void$/, '')), cell(m.doc || '')]),
  );
}

function elementSection(tag, page, multiple) {
  const clsName = api.elements[tag];
  const cls = api.classes[clsName];
  if (!cls) throw new Error(`${page.slug}: <${tag}> is not registered in src/elements.ts`);
  const h = multiple ? '###' : '##';
  const parts = [];
  if (multiple) parts.push(`## ${tag}\n\n${cell(cls.doc)}\n`);
  const props = propsTable(cls, page.extraProps?.[clsName]);
  parts.push(`${h} Properties${multiple ? '' : ''}\n\n${props || '_No Ionic properties: style it with CSS / Tailwind classes._\n'}`);
  const events = eventsTable(cls, page);
  if (events) parts.push(`${h} Events\n\n${events}\nHandlers receive the NativeScript event; \`event.detail\` mirrors Ionic\'s CustomEvent.\n`);
  const methods = methodsTable(cls);
  if (methods) parts.push(`${h} Methods\n\n${methods}`);
  const base = cls.extends ? `\n<p class="inherits">Extends NativeScript <code>${cls.extends.replace(/<.*/, '')}</code>: its properties, events and CSS (Tailwind classes included) work too. Class: <code>${clsName}</code>.</p>\n` : '';
  return parts.join('\n') + base;
}

function optionsSection(page) {
  if (!page.options?.length) return '';
  return (
    '## Options\n\n' +
    page.options
      .map((name) => {
        const i = api.interfaces[name];
        if (!i) throw new Error(`${page.slug}: interface ${name} not found in src/`);
        return `### ${name}\n\n${i.doc ? cell(i.doc) + '\n\n' : ''}${table(
          ['Field', 'Type', 'Description'],
          i.fields.map((f) => [`\`${f.name}${f.optional ? '?' : ''}\``, code(f.type), cell(f.doc || optionDocs[`${name}.${f.name}`] || optionDocs[f.name] || '')]),
        )}`;
      })
      .join('\n')
  );
}

function usageSection(page) {
  const fence = (lang, label, body) => '```' + `${lang} [${label}]\n${body.trim()}\n` + '```';
  const blocks = [fence('html', 'Angular', page.example)];
  if (!page.angularOnly) {
    blocks.push(fence('html', 'Vue', toVue(page.example)));
    blocks.push(fence('xml', 'NativeScript XML', toCoreXml(page.example)));
  }
  let out = `## Usage\n\n::: code-group\n${blocks.join('\n')}\n:::\n`;
  if (page.angularOnly) out += `\n::: tip Angular syntax\nThis example uses Angular template features. ${page.controller ? `In other frameworks, use \`${page.controller}\` (below).` : 'See [Frameworks](/guide/frameworks) for the other flavors.'}\n:::\n`;
  if (page.script) out += '\n```ts\n' + page.script.trim() + '\n```\n';
  return out;
}

function platformTable(page) {
  return `<div class="platforms">\n\n| | Renders as |\n| --- | --- |\n| **iOS** | ${page.ios} |\n| **Android** | ${page.android} |\n\n</div>\n`;
}

function sourceLinks(page) {
  const files = new Set(page.tags.flatMap((t) => api.classes[api.elements[t]]?.sources ?? []).filter((f) => !f.endsWith('.d.ts')));
  if (page.options) for (const o of page.options) files.add(api.interfaces[o].source);
  const dirs = [...new Set([...files].map((f) => f.replace(/\/[^/]+$/, '')))].sort();
  return dirs.length ? `\n---\n\nSource: ${dirs.map((d) => `[\`${d}\`](${REPO_URL}/tree/${SOURCE_BRANCH}/${d})`).join(' · ')}\n` : '';
}

function renderPage(page, shots) {
  const tags = page.tags.map((t) => `\`${t}\``).join(' · ');
  const lead = page.controller ? `\`${page.controller}\`` + (tags ? ` · ${tags}` : '') : tags;
  const multiple = page.tags.length > 1;
  return [
    `---\ntitle: ${page.title}\ndescription: ${JSON.stringify(page.summary.replace(/`/g, ''))}\n---\n`,
    `<!-- Generated by website/scripts/generate.mjs from content/pages.mjs and the source. Do not edit. -->\n`,
    `# ${page.title}\n`,
    `<p class="tags">${lead.replace(/`([^`]+)`/g, '<code>$1</code>')}</p>\n`,
    `${cell(page.summary)}\n`,
    platformTable(page),
    screenshotBlock(page, shots),
    usageSection(page),
    ...page.tags.map((t) => elementSection(t, page, multiple)),
    optionsSection(page),
    page.notes?.length ? `## Notes\n\n${page.notes.map((n) => `- ${n}`).join('\n')}\n` : '',
    sourceLinks(page),
  ]
    .filter(Boolean)
    .join('\n');
}

function renderIndex() {
  const rows = [];
  for (const cat of categories) {
    rows.push(`## ${cat}\n\n<div class="component-grid">`);
    for (const p of pages.filter((p) => p.category === cat)) {
      const tags = p.controller ? p.controller : p.tags[0];
      rows.push(`<a class="component-card" href="./${p.slug}"><strong>${p.title}</strong><code>${tags}</code><span>${cell(p.summary.split('. ')[0].replace(/`([^`]+)`/g, '$1').replace(/\.$/, ''))}.</span></a>`);
    }
    rows.push('</div>\n');
  }
  const mapping = table(
    ['Element', 'iOS', 'Android', 'Page'],
    pages.flatMap((p) => (p.tags.length ? [[p.tags.map(code).join(', '), p.ios, p.android, `[${p.title}](./${p.slug})`]] : [[code(p.controller), p.ios, p.android, `[${p.title}](./${p.slug})`]])),
  );
  return `---\ntitle: Components\n---\n\n<!-- Generated by website/scripts/generate.mjs. Do not edit. -->\n\n# Components\n\nEvery component keeps Ionic\'s tag, attributes and events, and renders a native view on each platform.\n\n${rows.join('\n')}\n## Native mapping\n\n${mapping}`;
}

export async function generate() {
  const outDir = join(docs, 'components');
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const shots = await buildScreenshots();
  for (const page of pages) writeFileSync(join(outDir, `${page.slug}.md`), renderPage(page, shots));
  writeFileSync(join(outDir, 'index.md'), renderIndex());
  const sidebar = categories.map((text) => ({
    text,
    collapsed: false,
    items: pages.filter((p) => p.category === text).map((p) => ({ text: p.title, link: `/components/${p.slug}` })),
  }));
  writeFileSync(join(docs, '.generated', 'sidebar.json'), JSON.stringify(sidebar, null, 2) + '\n');
  return { pages: pages.length, screenshots: shots.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await generate();
  console.log(`generated ${r.pages} component pages, ${r.screenshots} screenshot sets`);
}
