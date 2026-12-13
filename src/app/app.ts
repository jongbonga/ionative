import { CSSType, Color, GridLayout } from '@nativescript/core';

/** `<IonApp>`: Ionic's root container. A full-size grid on the background color; children stack. */
@CSSType('IonApp')
export class IonApp extends GridLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-app');
  }

  onLoaded() {
    super.onLoaded();
    this.style.backgroundColor ??= new Color(this.style.getCssVariable('--ion-background-color') || '#ffffff');
  }
}
