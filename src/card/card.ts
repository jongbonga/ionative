import { CSSType, Color, Label, StackLayout, isIOS } from '@nativescript/core';
import { resolveIonColor, withAlpha } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';

const textColor = (view: StackLayout | Label) => new Color(view.style.getCssVariable('--ion-text-color') || '#000000');

/**
 * `<IonCard color>` with `<IonCardHeader>` (`<IonCardSubtitle>`, `<IonCardTitle>`) and `<IonCardContent>`.
 * Ionic's card is styling on both platforms, so these are styled views with Ionic's ios / md metrics:
 * a rounded, shadowed surface (iOS) or a Material elevated card (Android).
 */
@CSSType('IonCard')
export class IonCard extends StackLayout {
  declare ionColor: string;

  constructor() {
    super();
    this.cssClasses.add('ion-card');
    this.margin = isIOS ? '24 16 30 16' : '10';
    this.borderRadius = isIOS ? 8 : 4;
    if (isIOS) this.style.boxShadow = '0 4 16 rgba(0, 0, 0, 0.12)';
    else this.androidElevation = 2;
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    this.style.backgroundColor = this.ionColor ? base : new Color(this.style.getCssVariable('--ion-background-color') || '#ffffff');
    this.style.color = this.ionColor ? contrast : withAlpha(textColor(this), isIOS ? 0.6 : 0.55);
  }
}
makeIonColorProperty(IonCard);

@CSSType('IonCardHeader')
export class IonCardHeader extends StackLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-card-header');
    this.padding = isIOS ? 20 : 16;
  }
}

/** Ionic: 28 bold (ios), 20 medium (md), in the text color. */
@CSSType('IonCardTitle')
export class IonCardTitle extends Label {
  constructor() {
    super();
    this.cssClasses.add('ion-card-title');
    this.textWrap = true;
    this.style.fontSize = isIOS ? 28 : 20;
    this.style.fontWeight = isIOS ? 'bold' : '500';
  }
  onLoaded() {
    super.onLoaded();
    if (!(this.parent?.parent as IonCard)?.ionColor) this.style.color = withAlpha(textColor(this), 0.85);
  }
}

/** Ionic: 12 bold uppercase (ios), 14 medium (md), dimmed. */
@CSSType('IonCardSubtitle')
export class IonCardSubtitle extends Label {
  constructor() {
    super();
    this.cssClasses.add('ion-card-subtitle');
    this.textWrap = true;
    this.style.fontSize = isIOS ? 12 : 14;
    this.style.fontWeight = isIOS ? 'bold' : '500';
    if (isIOS) this.style.textTransform = 'uppercase';
    this.marginBottom = 4;
  }
}

@CSSType('IonCardContent')
export class IonCardContent extends StackLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-card-content');
    this.padding = isIOS ? '0 20 20 20' : '0 16 16 16';
    this.style.fontSize = isIOS ? 16 : 14;
  }
}
