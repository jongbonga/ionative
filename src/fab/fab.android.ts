import { resolveIonColor } from '../common/color';
import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
import { materialContext } from '../common/material-context';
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
    const svg = iconSvg(this.icon);
    fab.setImageDrawable(svg ? ioniconImage(svg, 24) : (null as any));
  }
}
