import { CSSType, Image, Property } from '@nativescript/core';

/**
 * `<IonImg src alt>`: an image loaded off the main thread. Ionic 9 deprecates `ionImgDidLoad` and `ionError` for the
 * native `load` and `error` events (`ionImgWillLoad` has no replacement); all of them fire, and `ion-img` goes away in Ionic 10. Fills the width and keeps its aspect ratio.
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
      if (e.propertyName === 'isLoading' && !e.value) {
        const loaded = !!this.imageSource;
        // Ionic 9 deprecates `ionImgDidLoad` / `ionError` for the native `load` / `error`; both fire for now.
        this.notify({ eventName: loaded ? 'ionImgDidLoad' : 'ionError', object: this });
        this.notify({ eventName: loaded ? 'load' : 'error', object: this });
      }
    });
  }
}
new Property<IonImg, string>({ name: 'alt', valueChanged: (t, _, v) => (t.accessibilityLabel = v) }).register(IonImg);
