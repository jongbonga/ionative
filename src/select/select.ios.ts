import { GridLayout, View } from '@nativescript/core';
import { IonSelectBase } from './select-common';
export * from './select-common';

/** A clear button over the row whose menu is the popover (UIKit opens it natively on tap). */
class MenuButton extends View {
  createNativeView(): any {
    const button = UIButton.buttonWithType(UIButtonType.Custom);
    button.showsMenuAsPrimaryAction = true;
    return button;
  }
}

/** iOS: `interface="popover"` is a native UIMenu anchored to the row; alert and action sheet use the overlays. */
export class IonSelect extends IonSelectBase {
  private menuButton?: MenuButton;

  refresh() {
    super.refresh();
    this.describe();
    if (this.interface !== 'popover') return;
    if (!this.menuButton) {
      this.menuButton = new MenuButton();
      GridLayout.setColumnSpan(this.menuButton, 3);
      this.addChild(this.menuButton);
      this.menuButton.on('loaded', () => this.buildMenu());
    }
    this.buildMenu();
  }

  private buildMenu() {
    const button = this.menuButton?.nativeViewProtected as UIButton;
    if (!button) return;
    const actions = NSMutableArray.new<UIMenuElement>();
    for (const o of this.options) {
      const action = UIAction.actionWithTitleImageIdentifierHandler(o.text, null, null, () => {
        if (!this.multiple) return this.choose(o.value);
        const values: any[] = Array.isArray(this.value) ? this.value : [];
        this.choose(values.includes(o.value) ? values.filter((v) => v !== o.value) : [...values, o.value]);
      });
      action.state = this.isSelected(o) ? UIMenuElementState.On : UIMenuElementState.Off;
      if (o.disabled) action.attributes = UIMenuElementAttributes.Disabled;
      actions.addObject(action);
    }
    button.menu = UIMenu.menuWithTitleChildren(this.label ?? '', actions);
    button.enabled = this.isEnabled;
    this.describe();
  }

  /** VoiceOver: one button that says the label and the value, instead of separate texts and an unnamed button. */
  private describe() {
    const row = this.nativeViewProtected as UIView | undefined;
    if (!row) return;
    const button = this.menuButton?.nativeViewProtected as UIButton | undefined;
    // In popover mode the menu button is the element (UIKit opens its menu on activation), otherwise the row.
    const target = button ?? row;
    target.isAccessibilityElement = true;
    target.accessibilityLabel = this.accessibilityLabel || this.label || (null as any);
    target.accessibilityValue = this.selectedText || this.placeholder || (null as any);
    target.accessibilityTraits = UIAccessibilityTraitButton | (this.isEnabled ? 0 : UIAccessibilityTraitNotEnabled);
    if (button) row.accessibilityElements = NSArray.arrayWithObject(button);
  }

  protected openPopover() {
    // Opened by the menu button itself.
  }
}
