import { resolveIonColor } from '../common/color';
import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
import { IonFabButtonBase } from './fab-common';
export * from './fab-common';

/** iOS has no FAB: a filled circular UIButton with the Ionicon and a soft shadow, like Ionic's ios mode. */
export class IonFabButton extends IonFabButtonBase {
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
    const config = UIButtonConfiguration.filledButtonConfiguration();
    config.cornerStyle = UIButtonConfigurationCornerStyle.Capsule;
    config.baseBackgroundColor = base.ios;
    config.baseForegroundColor = contrast.ios;
    const svg = iconSvg(this.icon);
    config.image = svg ? ioniconImage(svg, this.size === 'small' ? 18 : 24) : null;
    button.configuration = config;
  }
}
