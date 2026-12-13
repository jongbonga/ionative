import { IonInputOtpBase } from './input-otp-common';
export * from './input-otp-common';

/** Android: the hidden EditText offers SMS one-time-code autofill. */
export class IonInputOtp extends IonInputOtpBase {
  constructor() {
    super();
    this.field.on('loaded', () => this.applyKeyboard());
  }

  applyKeyboard() {
    const et = this.field.nativeViewProtected as android.widget.EditText;
    if (!et) return;
    et.setAutofillHints(['smsOTPCode'] as any);
    et.setInputType(this.type === 'text' ? android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS : android.text.InputType.TYPE_CLASS_NUMBER);
    et.setCursorVisible(false);
    et.setBackground(null as any);
  }
}
