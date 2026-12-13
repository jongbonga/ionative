import { resolveIonColor } from '../common/color';
import { hasIcon, ioniconImage } from '../icon/icon-render';
import { materialContext } from '../common/material-context';
import { ICONS } from '../overlay/overlay-common';
import { IonFabButtonBase } from './fab-common';
export * from './fab-common';

/** Android: Material `FloatingActionButton` in the Ionic color. */
export class IonFabButton extends IonFabButtonBase {
  createNativeView() {
    return new com.google.android.material.floatingactionbutton.FloatingActionButton(materialContext(this._context));
  }

  protected applyNativeStyle(): void {
    const fab = this.nativeViewProtected as com.google.android.material.floatingactionbutton.FloatingActionButton;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    const FAB = com.google.android.material.floatingactionbutton.FloatingActionButton;
    fab.setSize(this.size === 'small' ? FAB.SIZE_MINI : FAB.SIZE_NORMAL);
    fab.setBackgroundTintList(android.content.res.ColorStateList.valueOf(base.android));
    fab.setImageTintList(android.content.res.ColorStateList.valueOf(contrast.android));
    const context = fab.getContext();
    const name = ICONS[this.icon]?.[1] ?? this.icon;
    const id = name ? ((android.R.drawable as any)[name] ?? context.getResources().getIdentifier(name, 'drawable', context.getPackageName())) : 0;
    fab.setImageDrawable(hasIcon(this.icon) ? ioniconImage(this.icon, 24)! : id ? context.getDrawable(id) : null);
  }
}
