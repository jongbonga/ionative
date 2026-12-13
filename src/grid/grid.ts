import { Application, CSSType, FlexboxLayout, Property, Screen, StackLayout, booleanConverter, type View } from '@nativescript/core';

/** Ionic's grid breakpoints (min width, dp). */
const BREAKPOINTS = [
  ['Xl', 1200],
  ['Lg', 992],
  ['Md', 768],
  ['Sm', 576],
  ['Xs', 0],
] as const;
/** `fixed` grid widths per breakpoint. */
const FIXED: Record<string, number> = { Sm: 540, Md: 720, Lg: 960, Xl: 1140 };

/** The breakpoints that apply at the current window width, widest first. */
const active = () => BREAKPOINTS.filter(([, min]) => Screen.mainScreen.widthDIPs >= min).map(([name]) => name);

/** `<IonGrid fixed>`: padding around rows; `fixed` caps the width per breakpoint, like Ionic. */
@CSSType('IonGrid')
export class IonGrid extends StackLayout {
  declare fixed: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-grid');
    this.padding = 5;
  }

  refresh() {
    const width = this.fixed ? FIXED[active()[0]] : undefined;
    this.width = width ?? 'auto';
    this.horizontalAlignment = width ? 'center' : 'stretch';
  }
}
new Property<IonGrid, boolean>({ name: 'fixed', defaultValue: false, valueConverter: booleanConverter, valueChanged: (t) => t.refresh() }).register(IonGrid);

/** `<IonRow>`: a wrapping flex row of `<IonCol>`s. */
@CSSType('IonRow')
export class IonRow extends FlexboxLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-row');
    this.flexWrap = 'wrap';
  }
}

const SIZES = ['size', 'offset', 'push', 'pull'] as const;
const NAMES = SIZES.flatMap((p) => [p, ...BREAKPOINTS.map(([b]) => p + b)]);

/**
 * `<IonCol size="6" sizeMd="4" offset="3">`: Ionic's 12-column sizing. No `size` shares the row equally,
 * `size="auto"` fits its content; `offset`, `push` and `pull` shift by columns. Breakpoint variants
 * (`sizeSm`, `offsetLg`…) follow the window width, as Ionic's media queries do.
 */
@CSSType('IonCol')
export class IonCol extends StackLayout {
  private onResize = () => this.refresh();

  constructor() {
    super();
    this.cssClasses.add('ion-col');
    this.padding = 5;
    this.refresh();
  }

  onLoaded() {
    super.onLoaded();
    Application.on('orientationChanged', this.onResize);
    this.refresh();
  }

  onUnloaded() {
    Application.off('orientationChanged', this.onResize);
    super.onUnloaded();
  }

  /** The value of `name` at the widest active breakpoint that sets it, else the plain attribute. */
  private resolve(name: (typeof SIZES)[number]): string | undefined {
    for (const b of active()) if ((this as any)[name + b] != null) return (this as any)[name + b];
    return (this as any)[name];
  }

  refresh() {
    const size = this.resolve('size');
    const columns = (v?: string) => (v ? `${(Number(v) / 12) * 100}%` : 0);
    if (size === 'auto') {
      this.width = 'auto';
      FlexboxLayout.setFlexGrow(this, 0);
    } else if (size) {
      this.width = columns(size) as any;
      FlexboxLayout.setFlexGrow(this, 0);
    } else {
      // Equal shares of the row: grow from nothing.
      this.width = 0;
      FlexboxLayout.setFlexGrow(this, 1);
    }
    this.marginLeft = columns(this.resolve('offset')) as any;
    const push = Number(this.resolve('push') ?? 0) - Number(this.resolve('pull') ?? 0);
    this.translateX = push ? (((this.parent as View)?.getActualSize().width ?? Screen.mainScreen.widthDIPs) * push) / 12 : 0;
  }
}
for (const name of NAMES) new Property<IonCol, string>({ name, valueChanged: (t) => t.refresh() }).register(IonCol);
