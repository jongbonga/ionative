import { resolveIonColor } from '../common/color';
import { IonIconBase } from './icon-common';
export * from './icon-common';

/** Android: a system (or app) drawable, tinted. */
export class IonIcon extends IonIconBase {
  refreshIonStyle(): void {
    const view = this.nativeViewProtected as android.widget.ImageView;
    if (!view || !this.name) return;
    const context = view.getContext();
    const name = this.symbol[1];
    const id = (android.R.drawable as any)[name] ?? context.getResources().getIdentifier(name, 'drawable', context.getPackageName());
    if (id) view.setImageResource(id);
    const tint = this.ionColor ? resolveIonColor(this, this.ionColor).base : this.style.color;
    view.setImageTintList(tint ? android.content.res.ColorStateList.valueOf(tint.android) : null);
  }
}
