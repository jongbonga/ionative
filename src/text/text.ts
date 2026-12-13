import { CSSType, StackLayout } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';

/** `<IonText color="danger">`: gives the Labels inside it an Ionic color (text color is inherited). */
@CSSType('IonText')
export class IonText extends StackLayout {
  declare ionColor: string;

  constructor() {
    super();
    this.cssClasses.add('ion-text');
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    if (this.ionColor) this.style.color = resolveIonColor(this, this.ionColor).base;
  }
}
makeIonColorProperty(IonText);
