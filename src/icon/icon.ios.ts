import { Color, ImageSource } from '@nativescript/core';
import { ionTextColor } from '../common/theme';
import { resolveIonColor } from '../common/color';
import { IonIconBase } from './icon-common';
import { ioniconImage } from './icon-render';
export * from './icon-common';

/** iOS: the Ionicon as a template UIImage, colored with `tintColor`. */
export class IonIcon extends IonIconBase {
  refreshIonStyle(): void {
    const svg = this.svg;
    this.imageSource = svg ? new ImageSource(ioniconImage(svg, this.drawSize)) : (null as any);
    this.tintColor = this.ionColor ? resolveIonColor(this, this.ionColor).base : (this.style.color ?? ionTextColor(this));
  }
}
