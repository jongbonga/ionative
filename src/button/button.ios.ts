import { IonButtonBase } from './button-common';
import { resolveIonColor } from '../common/color';
import { isLiquidGlassActive } from '../liquid-glass/liquid-glass';
export * from './button-common';

const SIZE = {
  small: UIButtonConfigurationSize.Small,
  default: UIButtonConfigurationSize.Medium,
  large: UIButtonConfigurationSize.Large,
} as const;

/**
 * iOS: a real UIButton driven by UIButton.Configuration (iOS 15+), the same API Apple's own
 * apps use. solid → filled, outline → plain + stroke, clear → plain.
 * With Liquid Glass active (iOS 26+, see setLiquidGlass): solid → prominent glass tinted with the color,
 * outline → regular glass with colored text, clear stays plain. Glass buttons are capsules, as in Apple's apps.
 */
export class IonButton extends IonButtonBase {
  protected applyNativeStyle(): void {
    const button = this.nativeViewProtected as unknown as UIButton;
    const { base, contrast } = resolveIonColor(this, this.ionColor);

    const glass = isLiquidGlassActive() && this.fill !== 'clear';
    const config = glass
      ? this.isFilled
        ? UIButtonConfiguration.prominentGlassButtonConfiguration()
        : UIButtonConfiguration.glassButtonConfiguration()
      : this.isFilled
        ? UIButtonConfiguration.filledButtonConfiguration()
        : UIButtonConfiguration.plainButtonConfiguration();
    config.title = this.text ?? '';
    config.buttonSize = SIZE[this.size] ?? SIZE.default;
    config.baseBackgroundColor = base.ios;
    config.baseForegroundColor = this.isFilled ? contrast.ios : base.ios;

    if (this.fill === 'outline' && !glass) {
      config.background.strokeColor = base.ios;
      config.background.strokeWidth = 1;
    }
    if (this.shape === 'round' || (glass && this.expand !== 'full')) {
      config.cornerStyle = UIButtonConfigurationCornerStyle.Capsule;
    } else if (this.expand === 'full') {
      config.cornerStyle = UIButtonConfigurationCornerStyle.Fixed;
      config.background.cornerRadius = 0;
    } else {
      config.cornerStyle = UIButtonConfigurationCornerStyle.Medium;
    }
    button.configuration = config;
  }
}
