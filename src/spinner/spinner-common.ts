import { CSSType, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

/** Ionic's spinner names. Each platform draws its own native spinner, so `name` only picks the size. */
export type IonSpinnerName = 'bubbles' | 'circles' | 'circular' | 'crescent' | 'dots' | 'lines' | 'lines-small' | 'lines-sharp' | 'lines-sharp-small';

/** Shared logic for `<IonSpinner>`: Ionic's `name`, `color`, `paused`. */
@CSSType('IonSpinner')
export abstract class IonSpinnerBase extends View {
  declare ionColor: string;
  declare name: IonSpinnerName;
  declare paused: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-spinner');
  }

  get small() {
    return this.name?.endsWith('-small');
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

  protected abstract applyNativeStyle(): void;
}

const refresh = (t: IonSpinnerBase) => t.refreshIonStyle();
makeIonColorProperty(IonSpinnerBase);
new Property<IonSpinnerBase, IonSpinnerName>({ name: 'name', defaultValue: undefined, valueChanged: refresh }).register(IonSpinnerBase);
new Property<IonSpinnerBase, boolean>({ name: 'paused', defaultValue: false, valueConverter: booleanConverter, valueChanged: refresh }).register(IonSpinnerBase);
