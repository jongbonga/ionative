import { Color, ImageSource } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { IonIconBase } from './icon-common';
import { hasIcon, ioniconImage } from './icon-render';
export * from './icon-common';

/** iOS: a registered Ionicon (see `addIcons`), else an SF Symbol. */
export class IonIcon extends IonIconBase {
  refreshIonStyle(): void {
    if (!this.name) return;
    if (hasIcon(this.name)) this.imageSource = new ImageSource(ioniconImage(this.name, 64));
    else this.src = `sys://${this.symbol[0]}`;
    this.tintColor = this.ionColor ? resolveIonColor(this, this.ionColor).base : (this.style.color ?? new Color('#000'));
  }
}
