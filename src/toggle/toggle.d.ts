import type { Switch } from '@nativescript/core';
import { IonToggleBase } from './toggle-common';
export * from './toggle-common';
/** `<IonToggle>`: UISwitch on iOS, Material 3 MaterialSwitch on Android. */
export declare class IonToggle extends IonToggleBase {
  protected createControl(): Switch;
  protected applyNativeStyle(): void;
}
