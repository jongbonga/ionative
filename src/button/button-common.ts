import { Button, CSSType, Image, Property } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { iconRefOf } from '../icon/icon-common';
import type { IconRef } from '../icon/ionicons';
import { onLiquidGlassChange } from '../liquid-glass/liquid-glass';

export type IonButtonFill = 'solid' | 'outline' | 'clear' | 'default';
export type IonButtonExpand = 'block' | 'full' | '';
export type IonButtonSize = 'small' | 'default' | 'large';
export type IonButtonShape = 'round' | '';

/**
 * Shared logic for `<IonButton>`. Extends NativeScript's Button, so `text`, `tap`, `isEnabled`
 * and every Tailwind/CSS layout class (`m-4`, `w-full`, `text-lg`...) keep working.
 */
@CSSType('IonButton')
export abstract class IonButtonBase extends Button {
  declare ionColor: string;
  declare fill: IonButtonFill;
  declare expand: IonButtonExpand;
  declare size: IonButtonSize;
  declare shape: IonButtonShape;
  /** The `<IonIcon>` child's icon (name, SVG data, ios / md); used by toolbar buttons. */
  declare icon?: string | IconRef;

  constructor() {
    super();
    this.cssClasses.add('ion-button');
    this.on('textChange', () => this.refreshIonStyle());
    this.on('isEnabledChange', () => this.refreshIonStyle());
  }

  /** Ionic's `disabled` attribute. */
  get disabled(): boolean {
    return !this.isEnabled;
  }
  set disabled(value: boolean | string) {
    this.isEnabled = !(value === true || value === 'true' || value === '');
  }

  get isFilled() {
    return this.fill === 'solid' || this.fill === 'default';
  }

  initNativeView(): void {
    super.initNativeView();
    this.refreshIonStyle();
  }

  private stopGlassWatch?: () => void;

  onLoaded(): void {
    super.onLoaded();
    // The app-level Liquid Glass toggle restyles live buttons.
    this.stopGlassWatch ??= onLiquidGlassChange(() => this.refreshIonStyle());
    // CSS variables are only known once the view is in the tree.
    this.refreshIonStyle();
  }

  onUnloaded(): void {
    this.stopGlassWatch?.();
    this.stopGlassWatch = undefined;
    super.onUnloaded();
  }

  refreshIonStyle(): void {
    this.horizontalAlignment = this.expand ? 'stretch' : this.horizontalAlignment === 'stretch' ? 'left' : this.horizontalAlignment;
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  /** Platform-specific: map fill/size/shape/color onto the native control. */
  protected abstract applyNativeStyle(): void;

  _addChildFromBuilder(name: string, value: any): void {
    if (value instanceof Image) this.icon = iconRefOf(value);
    else super._addChildFromBuilder(name, value);
  }
}

const refresh = (t: IonButtonBase) => t.refreshIonStyle();
makeIonColorProperty(IonButtonBase);
new Property<IonButtonBase, IonButtonFill>({ name: 'fill', defaultValue: 'solid', valueChanged: refresh }).register(IonButtonBase);
new Property<IonButtonBase, IonButtonExpand>({ name: 'expand', defaultValue: '', valueChanged: refresh }).register(IonButtonBase);
new Property<IonButtonBase, IonButtonSize>({ name: 'size', defaultValue: 'default', valueChanged: refresh }).register(IonButtonBase);
new Property<IonButtonBase, IonButtonShape>({ name: 'shape', defaultValue: '', valueChanged: refresh }).register(IonButtonBase);
