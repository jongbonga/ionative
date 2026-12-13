import { resolveIonColor } from '../common/color';
import { IonIconBase } from './icon-common';
import { hasIcon, ioniconImage } from './icon-render';
export * from './icon-common';

/** Android: a registered Ionicon (see `addIcons`), else a system (or app) drawable, tinted. */
export class IonIcon extends IonIconBase {
  refreshIonStyle(): void {
    const view = this.nativeViewProtected as android.widget.ImageView;
    if (!view || !this.name) return;
    const context = view.getContext();
    const name = this.symbol[1];
    if (hasIcon(this.name)) view.setImageDrawable(ioniconImage(this.name, 64)!);
    else {
      const id = (android.R.drawable as any)[name] ?? context.getResources().getIdentifier(name, 'drawable', context.getPackageName());
      if (id) view.setImageResource(id);
    }
    const tint = this.ionColor ? resolveIonColor(this, this.ionColor).base : this.style.color;
    view.setImageTintList(tint ? android.content.res.ColorStateList.valueOf(tint.android) : null);
  }
}
