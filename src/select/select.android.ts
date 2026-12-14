import { materialContext } from '../common/material-context';
import { IonSelectBase } from './select-common';
export * from './select-common';

/** Android: `interface="popover"` is a Material-themed PopupMenu anchored to the row; alert and action sheet use the overlays. */
export class IonSelect extends IonSelectBase {
  protected openPopover() {
    const anchor = this.nativeViewProtected as android.view.View;
    const popup = new android.widget.PopupMenu(materialContext(anchor.getContext()), anchor, android.view.Gravity.END);
    const menu = popup.getMenu();
    this.options.forEach((o, i) => {
      const item = menu.add(0, i, i, o.text);
      item.setCheckable(true);
      item.setChecked(this.isSelected(o));
      item.setEnabled(!o.disabled);
    });
    if (!this.multiple) menu.setGroupCheckable(0, true, true);
    let picked = false;
    popup.setOnMenuItemClickListener(
      new android.widget.PopupMenu.OnMenuItemClickListener({
        onMenuItemClick: (item) => {
          picked = true;
          const o = this.options[item.getItemId()];
          if (!this.multiple) this.choose(o.value);
          else {
            const values: any[] = Array.isArray(this.value) ? this.value : [];
            this.choose(values.includes(o.value) ? values.filter((v) => v !== o.value) : [...values, o.value]);
          }
          return true;
        },
      }),
    );
    popup.setOnDismissListener(new android.widget.PopupMenu.OnDismissListener({ onDismiss: () => this.dismissed(!picked) }));
    popup.show();
  }
}
