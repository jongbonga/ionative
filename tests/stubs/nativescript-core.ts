/**
 * A stand-in for '@nativescript/core' in unit tests, which run in plain Node. Only what the modules
 * under test touch at import time or in the tested paths; the real Color parser is not reproduced.
 */
const NAMED: Record<string, string> = { transparent: '#00000000', black: '#000000', white: '#ffffff', red: '#ff0000' };

export class Color {
  a = 255;
  r = 0;
  g = 0;
  b = 0;
  constructor(...args: any[]) {
    if (args.length >= 3) {
      if (args.length === 4) [this.a, this.r, this.g, this.b] = args;
      else [this.r, this.g, this.b] = args;
      return;
    }
    const value = String(args[0]).trim().toLowerCase();
    if (!Color.isValid(value)) throw new Error(`Invalid color: ${value}`);
    const rgba = /^rgba?\(([^)]+)\)$/.exec(value);
    if (rgba) {
      const [r, g, b, a = 1] = rgba[1].split(',').map(Number);
      Object.assign(this, { r, g, b, a: Math.round(a * 255) });
      return;
    }
    let hex = (NAMED[value] ?? value).slice(1);
    if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
    this.r = parseInt(hex.slice(0, 2), 16);
    this.g = parseInt(hex.slice(2, 4), 16);
    this.b = parseInt(hex.slice(4, 6), 16);
    if (hex.length === 8) this.a = parseInt(hex.slice(6, 8), 16);
  }
  static isValid(value: any): boolean {
    if (value instanceof Color) return true;
    if (typeof value !== 'string') return false;
    const v = value.trim().toLowerCase();
    return v in NAMED || /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(v) || /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)$/.test(v);
  }
  get hex() {
    return '#' + [this.r, this.g, this.b].map((n) => n.toString(16).padStart(2, '0')).join('');
  }
}

type Listener = (...args: any[]) => void;

/** Test controls for the fake application. */
export const fake = {
  root: undefined as any,
  appearance: 'light' as 'light' | 'dark',
  listeners: new Map<string, Set<Listener>>(),
  emit(event: string, ...args: any[]) {
    for (const l of [...(this.listeners.get(event) ?? [])]) l(...args);
  },
  reset() {
    this.root = undefined;
    this.appearance = 'light';
    this.listeners.clear();
  },
};

export const Application = {
  systemAppearanceChangedEvent: 'systemAppearanceChanged',
  getRootView: () => fake.root,
  systemAppearance: () => fake.appearance,
  on(event: string, listener: Listener) {
    if (!fake.listeners.has(event)) fake.listeners.set(event, new Set());
    fake.listeners.get(event)!.add(listener);
  },
  off(event: string, listener: Listener) {
    fake.listeners.get(event)?.delete(listener);
  },
};

/** A minimal view: a style with CSS variables, class names and children. */
export class View {
  cssClasses = new Set<string>();
  children: View[] = [];
  parent?: View;
  bindingContext: any;
  private variables: Record<string, string> = {};
  style: any = { getCssVariable: (name: string) => this.variables[name] ?? this.parent?.style.getCssVariable(name) ?? null };
  setCssVariable(name: string, value: string) {
    this.variables[name] = value;
  }
  add(child: View) {
    child.parent = this;
    this.children.push(child);
    return child;
  }
  eachChild(callback: (child: View) => boolean) {
    for (const c of this.children) callback(c);
  }
  on() {}
  off() {}
  notify() {}
  onLoaded() {}
  onUnloaded() {}
}

export function eachDescendant(view: View, callback: (child: View) => boolean) {
  for (const child of view.children) {
    if (callback(child)) eachDescendant(child, callback);
  }
}

export class Property<T, U> {
  constructor(readonly options: any) {}
  register(_ctor: any) {}
}
export const CSSType = () => (target: any) => target;
export const booleanConverter = (v: any) => v === true || v === 'true';
export const isIOS = false;
export const isAndroid = false;
