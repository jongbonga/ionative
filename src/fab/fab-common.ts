import { CSSType, FlexboxLayout, GridLayout, Property, View, booleanConverter } from '@nativescript/core';
import { iconLabel } from '../common/a11y';
import { makeIonColorProperty } from '../common/ion-color';
import { iconRefOf } from '../icon/icon-common';
import type { IconRef } from '../icon/ionicons';
import { close } from '../icon/builtin';
import { onLiquidGlassChange } from '../liquid-glass/liquid-glass';

const CELLS = { top: [0, 1], bottom: [2, 1], start: [1, 0], end: [1, 2] } as const;

/**
 * `<IonFab>`: positions its `<IonFabButton>` over `<IonContent>` (it is always fixed, Ionic's `slot="fixed"`).
 * `vertical`: top | center | bottom; `horizontal`: start | center | end; `edge` straddles the top/bottom edge.
 * With `<IonFabList>` children, the main button toggles `activated`, which shows the lists around it.
 */
@CSSType('IonFab')
export class IonFab extends GridLayout {
  declare vertical: 'top' | 'center' | 'bottom';
  declare horizontal: 'start' | 'center' | 'end';
  declare edge: boolean;
  declare activated: boolean;
  private main?: IonFabButtonBase;
  private icon?: string | IconRef;

  constructor() {
    super();
    this.cssClasses.add('ion-fab');
    this.rows = 'auto, auto, auto';
    this.columns = 'auto, auto, auto';
    this.position();
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    const [row, col] = child instanceof IonFabList ? CELLS[child.side ?? 'bottom'] : [1, 1];
    GridLayout.setRow(child, row);
    GridLayout.setColumn(child, col);
    child.horizontalAlignment = 'center';
    child.verticalAlignment = 'middle';
    if (child instanceof IonFabList) child.visibility = this.activated ? 'visible' : 'collapse';
    else if (child instanceof IonFabButtonBase && !this.main) {
      this.main = child;
      child.on('tap', () => this.hasList && (this.activated = !this.activated));
    }
  }

  private get hasList() {
    let found = false;
    this.eachChildView((c) => !(found = c instanceof IonFabList));
    return found;
  }

  /** Ionic's `close()`: hides the lists. */
  close() {
    this.activated = false;
  }

  applyActivated() {
    this.eachChildView((c) => {
      if (c instanceof IonFabList) c.show(this.activated);
      return true;
    });
    if (!this.main) return;
    // Like Ionic, the main button shows a close icon while the lists are open.
    if (this.activated) {
      this.icon = this.main.icon;
      this.main.icon = close;
    } else if (this.icon !== undefined) this.main.icon = this.icon;
  }

  position() {
    this.verticalAlignment = this.vertical === 'center' ? 'middle' : (this.vertical ?? 'bottom');
    this.horizontalAlignment = this.horizontal === 'start' ? 'left' : this.horizontal === 'center' ? 'center' : 'right';
    const v = this.edge ? -28 : 16;
    this.margin = `${this.vertical === 'top' ? v : 16} 16 ${this.vertical === 'bottom' || !this.vertical ? v : 16} 16`;
  }
}
const position = (t: IonFab) => t.position();
new Property<IonFab, string>({ name: 'vertical', valueChanged: position }).register(IonFab as any);
new Property<IonFab, string>({ name: 'horizontal', valueChanged: position }).register(IonFab as any);
new Property<IonFab, boolean>({ name: 'edge', defaultValue: false, valueConverter: booleanConverter, valueChanged: position }).register(IonFab);
new Property<IonFab, boolean>({ name: 'activated', defaultValue: false, valueConverter: booleanConverter, valueChanged: (t) => t.applyActivated() }).register(IonFab);

/**
 * `<IonFabList side="top">`: small fab buttons that open around the main button of an `<IonFab>`
 * (`top` | `bottom` | `start` | `end`; the first button sits nearest). Tapping one closes the fab.
 */
@CSSType('IonFabList')
export class IonFabList extends FlexboxLayout {
  declare side: 'top' | 'bottom' | 'start' | 'end';
  /** Ionic 9.1: set `animated` to false to show the buttons without the slide and fade. */
  declare animated: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-fab-list');
    this.alignItems = 'center';
    this.applySide();
  }

  applySide() {
    this.flexDirection = ({ top: 'column-reverse', bottom: 'column', start: 'row-reverse', end: 'row' } as const)[this.side ?? 'bottom'];
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    if (!(child instanceof IonFabButtonBase)) return;
    child.margin = 8;
    child.size ??= 'small';
    if (!child.ionColor) child.ionColor = 'light';
    child.on('tap', () => (this.parent as IonFab)?.close?.());
  }

  /** Fades and slides the buttons in from the main button, as Ionic does. */
  show(visible: boolean) {
    this.visibility = visible ? 'visible' : 'collapse';
    if (!visible) return;
    if (this.animated === false) return;
    const [dx, dy] = ({ top: [0, 20], bottom: [0, -20], start: [20, 0], end: [-20, 0] } as const)[this.side ?? 'bottom'];
    this.eachChildView((c) => {
      c.opacity = 0;
      c.translateX = dx;
      c.translateY = dy;
      c.animate({ opacity: 1, translate: { x: 0, y: 0 }, duration: 200, delay: 30 * this.getChildIndex(c) });
      return true;
    });
  }
}
new Property<IonFabList, boolean>({ name: 'animated', defaultValue: true, valueConverter: booleanConverter }).register(IonFabList as any);
new Property<IonFabList, string>({ name: 'side', valueChanged: (t) => t.applySide() }).register(IonFabList as any);

/**
 * Shared logic for `<IonFabButton>`: Ionic's `color`, `size` (`small`) and `disabled`. The icon is an
 * `<IonIcon>` child, as in Ionic, or the `icon` attribute.
 */
@CSSType('IonFabButton')
export abstract class IonFabButtonBase extends View {
  declare ionColor: string;
  declare size: 'small' | undefined;
  declare disabled: boolean;
  /** An Ionicon name (or SVG data), or the `<IonIcon>` child's icon. */
  declare icon: string | IconRef;

  constructor() {
    super();
    this.cssClasses.add('ion-fab-button');
  }

  get diameter() {
    return this.size === 'small' ? 40 : 56;
  }

  _addChildFromBuilder(_name: string, value: any): void {
    const ref = iconRefOf(value);
    if (ref) this.icon = ref;
  }

  // The icon child is read, not added.
  _removeView(view: any): void {
    if (view.parent === this) super._removeView(view);
  }

  initNativeView(): void {
    super.initNativeView();
    this.refreshIonStyle();
  }

  private stopGlassWatch?: () => void;
  private iconName?: string;

  onLoaded(): void {
    super.onLoaded();
    // The app-level Liquid Glass toggle restyles live buttons.
    this.stopGlassWatch ??= onLiquidGlassChange(() => this.refreshIonStyle());
    this.refreshIonStyle();
  }

  onUnloaded(): void {
    this.stopGlassWatch?.();
    this.stopGlassWatch = undefined;
    super.onUnloaded();
  }

  refreshIonStyle(): void {
    this.width = this.height = this.diameter;
    this.isEnabled = !this.disabled;
    // An icon-only button has no text for a screen reader: name it after its icon unless the app named it.
    const label = iconLabel(this.icon);
    if (label && (!this.accessibilityLabel || this.accessibilityLabel === this.iconName)) this.accessibilityLabel = this.iconName = label;
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  protected abstract applyNativeStyle(): void;
}
const refresh = (t: IonFabButtonBase) => t.refreshIonStyle();
new Property<IonFabButtonBase, string>({ name: 'size', valueChanged: refresh }).register(IonFabButtonBase as any);
new Property<IonFabButtonBase, string | IconRef>({ name: 'icon', valueChanged: refresh }).register(IonFabButtonBase);
new Property<IonFabButtonBase, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: refresh }).register(IonFabButtonBase);
makeIonColorProperty(IonFabButtonBase);
