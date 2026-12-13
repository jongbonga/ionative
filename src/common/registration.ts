/**
 * Framework-neutral planning for `registerElement` calls. Kept free of imports so it can be unit tested in plain Node.
 *
 * Angular accepts both `ion-button` and `IonButton`. NativeScript Vue and React NativeScript normalize names
 * (dashes removed, lower-cased), so `ion-button` and `IonButton` are the same element and registering both throws
 * "Element for ... already registered". `planRegistrations` therefore keeps one entry per normalized name.
 */

export interface ElementMeta {
  /** The view is not added to its parent; it attaches itself (header, toolbar, menu). */
  skipAddToDom?: boolean;
}

export interface PlannedElement<V> {
  /** PascalCase tag, e.g. `IonButton`. */
  name: string;
  view: V;
  meta: ElementMeta;
}

/** Same normalization as nativescript-vue and react-nativescript. */
export const normalizeElementName = (name: string) => name.replace(/-/g, '').toLowerCase();

/** Elements that attach to the page instead of their parent. */
const SKIPS_DOM = new Set(['ionheader', 'iontoolbar', 'ionmenu']);

export function planRegistrations<V>(elements: Record<string, V>): PlannedElement<V>[] {
  const seen = new Map<string, PlannedElement<V>>();
  for (const [name, view] of Object.entries(elements)) {
    const key = normalizeElementName(name);
    const existing = seen.get(key);
    // Prefer the PascalCase spelling as the canonical name.
    if (existing && (existing.name === name || !/^[A-Z]/.test(name))) continue;
    seen.set(key, { name, view, meta: SKIPS_DOM.has(key) ? { skipAddToDom: true } : {} });
  }
  return [...seen.values()];
}
