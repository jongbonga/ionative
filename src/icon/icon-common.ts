import { CSSType, Image, Property } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { ICONS } from '../overlay/overlay-common';

/**
 * `<IonIcon name="add">`: common Ionicons names mapped to SF Symbols (iOS) and Android system drawables
 * (see `ICONS`); any other name is used as an SF Symbol / drawable name. Tinted with `color`, or the text color.
 */
@CSSType('IonIcon')
export abstract class IonIconBase extends Image {
  declare ionColor: string;
  declare name: string;

  constructor() {
    super();
    this.cssClasses.add('ion-icon');
    this.stretch = 'aspectFit';
  }

  /** [SF Symbol, Android drawable] for `name`. */
  get symbol(): [string, string] {
    return ICONS[this.name] ?? [this.name, this.name];
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  abstract refreshIonStyle(): void;
}
new Property<IonIconBase, string>({ name: 'name', valueChanged: (t) => t.refreshIonStyle() }).register(IonIconBase);
makeIonColorProperty(IonIconBase);
