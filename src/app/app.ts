import { CSSType, GridLayout } from '@nativescript/core';
import { ionBackgroundColor, styleDefault } from '../common/theme';

/** `<IonApp>`: Ionic's root container. A full-size grid on the background color; children stack. */
@CSSType('IonApp')
export class IonApp extends GridLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-app');
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  /** `--ion-background-color`, unless the app gave it a background; re-read on a theme change. */
  refreshIonStyle(): void {
    styleDefault(this, 'backgroundColor', ionBackgroundColor(this));
  }
}
