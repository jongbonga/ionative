import { CSSType, Image, Property } from '@nativescript/core';

/**
 * `<IonImg src alt>`: an image loaded off the main thread, with Ionic's `ionImgWillLoad`, `ionImgDidLoad`
 * and `ionError` events. Fills the width and keeps its aspect ratio.
 */
@CSSType('IonImg')
export class IonImg extends Image {
  declare alt: string;

  constructor() {
    super();
    this.cssClasses.add('ion-img');
    this.loadMode = 'async';
    this.on('propertyChange', (e: any) => {
      if (e.propertyName === 'src' && e.value) this.notify({ eventName: 'ionImgWillLoad', object: this });
      if (e.propertyName === 'isLoading' && !e.value) this.notify({ eventName: this.imageSource ? 'ionImgDidLoad' : 'ionError', object: this });
    });
  }
}
new Property<IonImg, string>({ name: 'alt', valueChanged: (t, _, v) => (t.accessibilityLabel = v) }).register(IonImg);
