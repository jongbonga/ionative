import type { TextField, TextView } from '@nativescript/core';
import { IonInputBase } from './input-common';
export * from './input-common';
/** `<IonInput>`: UITextField on iOS, Material TextInputLayout on Android. */
export declare class IonInput extends IonInputBase {
  protected createField(): TextField | TextView;
  protected applyNativeStyle(): void;
}
/** `<IonTextarea>`: UITextView on iOS, multi-line Material TextInputLayout on Android. */
export declare class IonTextarea extends IonInput {}
