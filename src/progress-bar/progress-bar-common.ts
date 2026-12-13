import { CSSType, Property, View } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

export type IonProgressBarType = 'determinate' | 'indeterminate';

/** Shared logic for `<IonProgressBar>`. `buffer` and `reversed` are planned, not implemented. */
@CSSType('IonProgressBar')
export abstract class IonProgressBarBase extends View {
  declare ionColor: string;
  /** 0 to 1, like Ionic. Ignored when `type="indeterminate"`. */
  declare value: number;
  declare type: IonProgressBarType;

  constructor() {
    super();
    this.cssClasses.add('ion-progress-bar');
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
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  protected get clampedValue() {
    const v = Number(this.value);
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }

  protected abstract applyNativeStyle(): void;
}

const refresh = (t: IonProgressBarBase) => t.refreshIonStyle();
makeIonColorProperty(IonProgressBarBase);
new Property<IonProgressBarBase, number>({ name: 'value', defaultValue: 0, valueConverter: parseFloat, valueChanged: refresh }).register(IonProgressBarBase);
new Property<IonProgressBarBase, IonProgressBarType>({ name: 'type', defaultValue: 'determinate', valueChanged: refresh }).register(IonProgressBarBase);
