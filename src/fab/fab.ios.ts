import { resolveIonColor } from '../common/color';
import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
import { liquidGlass } from '../liquid-glass/liquid-glass';
import { IonFabButtonBase } from './fab-common';
export * from './fab-common';

/**
 * iOS has no FAB: a filled circular UIButton with the Ionicon and a soft shadow, like Ionic's ios mode.
 * With Liquid Glass on (iOS 26+), it is UIKit's prominent glass button tinted with the color, as floating
 * buttons are in the iOS 26 design.
 */
export class IonFabButton extends IonFabButtonBase {
  private stopGlass?: () => void;

  onLoaded(): void {
    super.onLoaded();
    this.stopGlass ??= liquidGlass.onChange(() => this.refreshIonStyle());
  }

  onUnloaded(): void {
    this.stopGlass?.();
    this.stopGlass = undefined;
    super.onUnloaded();
  }

  createNativeView() {
    const button = UIButton.buttonWithType(UIButtonType.System);
    button.layer.shadowOpacity = 0.25;
    button.layer.shadowRadius = 6;
    button.layer.shadowOffset = CGSizeMake(0, 3);
    return button;
  }

  protected applyNativeStyle(): void {
    const button = this.nativeViewProtected as UIButton;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    const glass = liquidGlass.enabled;
    const config = glass ? UIButtonConfiguration.prominentGlassButtonConfiguration() : UIButtonConfiguration.filledButtonConfiguration();
    // Prominent glass takes its tint from the button; the glass casts its own shadow.
    button.tintColor = glass ? base.ios : (null as any);
    button.layer.shadowOpacity = glass ? 0 : 0.25;
    config.cornerStyle = UIButtonConfigurationCornerStyle.Capsule;
    config.baseBackgroundColor = base.ios;
    config.baseForegroundColor = contrast.ios;
    const svg = iconSvg(this.icon);
    config.image = svg ? ioniconImage(svg, this.size === 'small' ? 18 : 24) : null;
    button.configuration = config;
  }
}
