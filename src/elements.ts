import { IonButton } from './button/button';
import { IonProgressBar } from './progress-bar/progress-bar';

/**
 * Tag name → view class, for framework registration. Both PascalCase and Ionic's kebab-case
 * names are listed so existing Ionic templates (`<ion-button>`) work unchanged.
 *
 *   Angular: for (const [n, v] of Object.entries(ionElements)) registerElement(n, () => v);
 *   Vue:     for (const [n, v] of Object.entries(ionElements)) registerElement(n, () => v);
 *   React:   for (const [n, v] of Object.entries(ionElements)) registerElement(n, () => v);
 *   Core XML: xmlns:ion="ionative" then <ion:IonButton />
 */
export const ionElements = {
  IonButton,
  'ion-button': IonButton,
  IonProgressBar,
  'ion-progress-bar': IonProgressBar,
};
