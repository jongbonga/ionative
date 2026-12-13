// Turns an example written in Angular template syntax into its NativeScript-Vue and core XML
// equivalents. Examples stay within a small subset (static attributes, [prop]="expr",
// (event)="handler(...)", text content), so a tag-level rewrite is enough.

const TAG = /<!--[\s\S]*?-->|<(\/?)([A-Za-z][\w.-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g;
const ATTR = /([^\s=]+)(?:="([^"]*)")?/g;

export const pascal = (tag) => tag.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());

function attrs(source) {
  return [...source.matchAll(ATTR)].map(([, name, value]) => ({ name, value }));
}

function rewriteAttr({ name, value }, flavor) {
  const bound = name.match(/^\[(.+)\]$/);
  const event = name.match(/^\((.+)\)$/);
  if (flavor === 'vue') {
    if (bound) return `:${bound[1]}="${value}"`;
    if (event) return `@${event[1]}="${value}"`;
  } else {
    // core XML: bindings use the page's bindingContext; events name a function on it.
    if (bound) return `${bound[1]}="{{ ${value} }}"`;
    if (event) return `${event[1]}="${value.match(/^[\w$.]+/)?.[0] ?? value}"`;
  }
  return value === undefined ? `${name}="true"` : `${name}="${value}"`;
}

export function toVue(src) {
  return src.replace(TAG, (whole, close, tag, attrSrc, selfClose) => {
    if (whole.startsWith('<!--')) return whole;
    if (close) return whole;
    const list = attrs(attrSrc).map((a) => ' ' + rewriteAttr(a, 'vue')).join('');
    return `<${tag}${list}${selfClose ? ' /' : ''}>`;
  });
}

/** Core XML has no text content for custom views: `<ion-toggle>Wi-Fi</ion-toggle>` → `text="Wi-Fi"`. */
export function toCoreXml(src) {
  const textChild = /<(ion-[\w-]+)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*>([^<>{}]+)<\/\1>/g;
  let out = src.replace(textChild, (whole, tag, attrSrc, text) =>
    text.trim() ? `<${tag}${attrSrc} text="${text.trim()}"></${tag}>` : whole,
  );
  // Empty element pairs collapse to self-closing tags.
  out = out.replace(/<([A-Za-z][\w.-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*><\/\1>/g, '<$1$2 />');
  out = out.replace(TAG, (whole, close, tag, attrSrc, selfClose) => {
    if (whole.startsWith('<!--')) return whole;
    const name = tag.startsWith('ion-') ? `ion:${pascal(tag)}` : tag;
    if (close) return `</${name}>`;
    const list = attrs(attrSrc).map((a) => ' ' + rewriteAttr(a, 'xml')).join('');
    return `<${name}${list}${selfClose ? ' /' : ''}>`;
  });
  return `<!-- on the page root: <Page xmlns:ion="ionative"> -->\n${out}`;
}
