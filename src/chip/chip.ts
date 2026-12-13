import { CSSType, Color, Property, StackLayout, booleanConverter } from '@nativescript/core';
import { resolveIonColor, withAlpha } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';

/**
 * `<IonChip color="primary" outline><IonIcon .../><IonLabel>Text</IonLabel></IonChip>`: a capsule row.
 * Neither UIKit nor a Material Chip can host arbitrary children (icon, avatar, label, close icon),
 * so it is the same styled row on both platforms, with Ionic's chip metrics and colors.
 */
@CSSType('IonChip')
export class IonChip extends StackLayout {
  declare ionColor: string;
  declare outline: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-chip');
    this.orientation = 'horizontal';
    this.horizontalAlignment = 'left';
    this.verticalAlignment = 'middle';
    this.height = 32;
    this.borderRadius = 16;
    this.padding = '0 12';
    this.margin = 4;
    this.style.fontSize = 14;
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    // Ionic: rgba(color, .08) on rgba(text, .12) by default; text in the color's shade (rgba(text, .87) by default).
    const tone = this.ionColor ? resolveIonColor(this, this.ionColor).base : new Color(this.style.getCssVariable('--ion-text-color') || '#000000');
    this.style.backgroundColor = this.outline ? new Color('transparent') : withAlpha(tone, this.ionColor ? 0.08 : 0.12);
    this.style.borderWidth = this.outline ? 1 : 0;
    this.style.borderColor = withAlpha(tone, 0.32);
    this.style.color = this.ionColor ? tone : withAlpha(tone, 0.87);
    this.opacity = this.disabled ? 0.4 : 1;
    this.isUserInteractionEnabled = !this.disabled;
  }
}
makeIonColorProperty(IonChip);
for (const name of ['outline', 'disabled'])
  new Property<IonChip, boolean>({ name, defaultValue: false, valueConverter: booleanConverter, valueChanged: (c) => c.refreshIonStyle() }).register(IonChip);
