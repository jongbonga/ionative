import type { View } from '@nativescript/core';
import { IonCheckboxBase } from './checkbox-common';
export * from './checkbox-common';
/** `<IonCheckbox>`: SF Symbols circle (Ionic's ios look) on iOS, Material 3 MaterialCheckBox on Android. */
export declare class IonCheckbox extends IonCheckboxBase {
  protected createControl(): View;
  syncChecked(): void;
  protected applyNativeStyle(): void;
}
