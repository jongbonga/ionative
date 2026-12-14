import { CSSType, Color, ContentView, Property, booleanConverter } from '@nativescript/core';

/**
 * `<IonBackdrop visible tappable>`: a full-size scrim (Ionic's `--ion-backdrop-color` at 32%). Fires
 * `ionBackdropTap` when tapped; `tappable="false"` lets it ignore taps, `visible="false"` keeps it clear.
 */
@CSSType('IonBackdrop')
export class IonBackdrop extends ContentView {
  declare visible: boolean;
  declare tappable: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-backdrop');
    this.on('tap', () => this.tappable && this.notify({ eventName: 'ionBackdropTap', object: this }));
  }

  onLoaded() {
    super.onLoaded();
    this.refresh();
  }

  refresh() {
    const color = new Color(this.style.getCssVariable('--ion-backdrop-color') || '#000000');
    this.backgroundColor = this.visible ? new Color(82, color.r, color.g, color.b) : 'transparent';
    this.isUserInteractionEnabled = this.tappable;
  }
}
for (const name of ['visible', 'tappable'] as const)
  new Property<IonBackdrop, boolean>({ name, defaultValue: true, valueConverter: booleanConverter, valueChanged: (t) => t.refresh() }).register(IonBackdrop);
