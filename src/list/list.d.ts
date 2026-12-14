import type { View } from '@nativescript/core';
import { IonItemBase, IonListBase } from './list-common';
export * from './list-common';
/** `<IonList>`: plain or inset-grouped (iOS), Material surface or inset card (Android). */
export declare class IonList extends IonListBase {
  protected applyNativeStyle(): void;
}
/** `<IonItem>`: inset-grouped cell (iOS), Material list item (Android). */
export declare class IonItem extends IonItemBase {
  protected defaultDetail: boolean;
  protected createChevron(): View;
  protected applyNativeStyle(): void;
}
