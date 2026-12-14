import type { View } from '@nativescript/core';
import { IonRadioBase } from './radio-common';
export * from './radio-common';
/** `<IonRadio>`: a checkmark row on iOS (Ionic's ios mode), Material MaterialRadioButton on Android. */
export declare class IonRadio extends IonRadioBase {
  protected createControl(): View;
  syncChecked(): void;
  protected applyNativeStyle(): void;
}
