import { CSSType, Property, StackLayout, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { iconRefOf } from '../icon/icon-common';
import type { IconRef } from '../icon/ionicons';

/**
 * `<IonFab>`: positions its `<IonFabButton>` over `<IonContent>` (it is always fixed, Ionic's `slot="fixed"`).
 * `vertical`: top | center | bottom; `horizontal`: start | center | end; `edge` straddles the top/bottom edge.
 */
@CSSType('IonFab')
export class IonFab extends StackLayout {
  declare vertical: 'top' | 'center' | 'bottom';
  declare horizontal: 'start' | 'center' | 'end';
  declare edge: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-fab');
    this.position();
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

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle(): void {
    this.width = this.height = this.diameter;
    this.isEnabled = !this.disabled;
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  protected abstract applyNativeStyle(): void;
}
const refresh = (t: IonFabButtonBase) => t.refreshIonStyle();
new Property<IonFabButtonBase, string>({ name: 'size', valueChanged: refresh }).register(IonFabButtonBase as any);
new Property<IonFabButtonBase, string | IconRef>({ name: 'icon', valueChanged: refresh }).register(IonFabButtonBase);
new Property<IonFabButtonBase, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: refresh }).register(IonFabButtonBase);
makeIonColorProperty(IonFabButtonBase);
