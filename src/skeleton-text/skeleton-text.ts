import { CSSType, Color, Property, StackLayout, booleanConverter } from '@nativescript/core';

/**
 * `<IonSkeletonText animated style="width: 60%">`: a rounded placeholder bar, the same view on both platforms
 * (Ionic's is plain styling too). `animated` pulses its opacity.
 */
@CSSType('IonSkeletonText')
export class IonSkeletonText extends StackLayout {
  declare animated: boolean;
  private pulsing = false;

  constructor() {
    super();
    this.cssClasses.add('ion-skeleton-text');
    this.height = 16;
    this.borderRadius = 4;
    this.margin = '4 0';
    this.horizontalAlignment = 'left';
  }

  onLoaded() {
    super.onLoaded();
    // Ionic: rgba(var(--ion-text-color-rgb), .065).
    const text = new Color(this.style.getCssVariable('--ion-text-color') || '#000000');
    this.style.backgroundColor = new Color(Math.round(0.065 * 255), text.r, text.g, text.b);
    this.refreshAnimation();
  }

  onUnloaded() {
    this.pulsing = false;
    super.onUnloaded();
  }

  async refreshAnimation() {
    const run = this.animated && this.isLoaded;
    if (run === this.pulsing) return;
    this.pulsing = run;
    while (this.pulsing) {
      await this.animate({ opacity: 0.4, duration: 700, curve: 'easeInOut' }).catch(() => undefined);
      await this.animate({ opacity: 1, duration: 700, curve: 'easeInOut' }).catch(() => undefined);
    }
  }
}
new Property<IonSkeletonText, boolean>({ name: 'animated', defaultValue: false, valueConverter: booleanConverter, valueChanged: (s) => s.refreshAnimation() }).register(IonSkeletonText);
