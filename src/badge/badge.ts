import { CSSType, Label, isIOS } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';

/**
 * `<IonBadge color="danger">3</IonBadge>`: a small capsule label, the same view on both platforms
 * (Ionic's badge is plain styling too). Inside an `<IonTabButton>` it becomes the native tab badge.
 */
@CSSType('IonBadge')
export class IonBadge extends Label {
  declare ionColor: string;

  constructor() {
    super();
    this.cssClasses.add('ion-badge');
    this.horizontalAlignment = 'left';
    this.verticalAlignment = 'middle';
    this.textAlignment = 'center';
    this.fontSize = 13;
    this.fontWeight = 'bold';
    this.padding = '3 8';
    this.borderRadius = isIOS ? 10 : 4;
    this.minWidth = 20;
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    this.style.backgroundColor = base;
    this.style.color = contrast;
  }
}
makeIonColorProperty(IonBadge);
