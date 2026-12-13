import { Color } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { IonIconBase } from './icon-common';
export * from './icon-common';

/** iOS: an SF Symbol. */
export class IonIcon extends IonIconBase {
  refreshIonStyle(): void {
    if (!this.name) return;
    this.src = `sys://${this.symbol[0]}`;
    this.tintColor = this.ionColor ? resolveIonColor(this, this.ionColor).base : (this.style.color ?? new Color('#000'));
  }
}
