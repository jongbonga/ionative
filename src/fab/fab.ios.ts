import { resolveIonColor } from '../common/color';
import { ICONS } from '../overlay/overlay-common';
import { hasIcon, ioniconImage } from '../icon/icon-render';
import { IonFabButtonBase } from './fab-common';
export * from './fab-common';

/** iOS has no FAB: a filled circular UIButton with an SF Symbol and a soft shadow, like Ionic's ios mode. */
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
    const symbol = ICONS[this.icon]?.[0] ?? this.icon;
    const weight = UIImageSymbolConfiguration.configurationWithPointSizeWeight(this.size === 'small' ? 16 : 22, UIImageSymbolWeight.Semibold);
    config.image = hasIcon(this.icon) ? ioniconImage(this.icon, this.size === 'small' ? 20 : 24) : symbol ? UIImage.systemImageNamedWithConfiguration(symbol, weight) : null;
    button.configuration = config;
  }
}
