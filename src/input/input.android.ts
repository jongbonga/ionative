import { TextField, TextView, paddingInternalProperty } from '@nativescript/core';
import { IonInputBase } from './input-common';
import { resolveIonColor } from '../common/color';
import { colorStates } from '../common/color-states';
import { materialContext } from '../common/material-context';
export * from './input-common';

// The textfield package is missing from the bundled typings.
const material = () => (com.google.android.material as any).textfield;

/** A NativeScript text field whose native view is a Material TextInputLayout around a TextInputEditText. */
function withTextInputLayout(Base: typeof TextField | typeof TextView): typeof TextField {
  return class extends (Base as typeof TextField) {
    createNativeView(): any {
      const layout = new (material().TextInputLayout)(materialContext(this._context));
      layout.addView(new (material().TextInputEditText)(layout.getContext()));
      return layout;
    }

    // @ts-ignore: TextBase declares it as a property; at runtime it is a getter we can override.
    get nativeTextViewProtected(): any {
      return (this.nativeViewProtected as any)?.getEditText();
    }

    // Keep Material's own padding: CSS resets (Tailwind preflight) would zero it.
    [paddingInternalProperty.setNative]() {}
  };
}
const MaterialTextField = withTextInputLayout(TextField);
const MaterialTextView = withTextInputLayout(TextView);

/** Android: Material TextInputLayout, which draws the label, helper/error text, counter, clear button and fill. */
export class IonInput extends IonInputBase {
  private defaultStroke?: number;

  protected createField() {
    return new (this.multiline ? MaterialTextView : MaterialTextField)();
  }

  protected applyNativeStyle(): void {
    const layout = this.field.nativeViewProtected as any;
    const T = material().TextInputLayout;
    const { base } = resolveIonColor(this, this.ionColor);

    layout.setHint(this.label || null);
    // Stacked keeps the label above the field; floating (and Material's default) moves it in until focused.
    layout.setExpandedHintEnabled(this.labelPlacement !== 'stacked');
    layout.setPlaceholderText(this.placeholder || null);
    layout.setHelperText(this.helperText || null);
    layout.setError(this.errorText || null);
    layout.setCounterEnabled(!!this.counter && this.maxlength > 0);
    if (this.maxlength > 0) layout.setCounterMaxLength(this.maxlength);
    layout.setEndIconMode(this.clearInput ? T.END_ICON_CLEAR_TEXT : this.type === 'password' || this.passwordToggle ? T.END_ICON_PASSWORD_TOGGLE : T.END_ICON_NONE);

    const edit = layout.getEditText() as android.widget.EditText;
    // Ionic md without fill is an underlined field, which is Material's filled style.
    layout.setBoxBackgroundMode(this.fill === 'outline' ? T.BOX_BACKGROUND_OUTLINE : T.BOX_BACKGROUND_FILLED);
    edit.setBackground(null as any);
    // Unfocused, the box keeps the theme's outline color.
    const M = com.google.android.material as any;
    this.defaultStroke ??= M.color.MaterialColors.getColor(layout, M.R.attr.colorOutline) as number;
    layout.setBoxStrokeColorStateList(colorStates([android.R.attr.state_focused, base], [0, this.defaultStroke]));
    layout.setHintTextColor(colorStates([0, base]));
    if (android.os.Build.VERSION.SDK_INT >= 29) edit.getTextCursorDrawable()?.setTint(base.android);
    layout.setAlpha(this.isEnabled ? 1 : 0.38);
  }
}

/** `<IonTextarea>`: the same, over a multi-line edit text. */
export class IonTextarea extends IonInput {
  protected get multiline() {
    return true;
  }
}
