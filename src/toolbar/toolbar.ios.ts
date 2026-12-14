import { unsetValue } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { IonToolbarBase } from './toolbar-common';
export * from './toolbar-common';

/** iOS: the UINavigationBar. `color` fills the bar and tints the title and buttons with the contrast color. */
export class IonToolbar extends IonToolbarBase {
  protected applyNativeStyle(): void {
    const color = this.ionColor ? resolveIonColor(this, this.ionColor) : undefined;
    this.style.backgroundColor = color?.base ?? (unsetValue as any);
    this.style.color = color?.contrast ?? (unsetValue as any);
  }
}
