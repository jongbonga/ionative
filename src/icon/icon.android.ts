import { resolveIonColor } from '../common/color';
import { ionTextColor } from '../common/theme';
import { IonIconBase } from './icon-common';
import { ioniconImage } from './icon-render';
export * from './icon-common';

/** Android: the Ionicon as a bitmap drawable in the ImageView, colored with its tint list. */
export class IonIcon extends IonIconBase {
  refreshIonStyle(): void {
    const view = this.nativeViewProtected as android.widget.ImageView;
    if (!view) return;
    const svg = this.svg;
    view.setImageDrawable(svg ? ioniconImage(svg, this.drawSize) : null);
    const tint = this.ionColor ? resolveIonColor(this, this.ionColor).base : (this.style.color ?? ionTextColor(this));
    view.setImageTintList(android.content.res.ColorStateList.valueOf(tint.android));
  }
}
