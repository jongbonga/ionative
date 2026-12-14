import { IonInputOtpBase } from './input-otp-common';
export * from './input-otp-common';

/** iOS: the hidden UITextField is a one-time-code field, so codes from Messages are suggested above the keyboard. */
export class IonInputOtp extends IonInputOtpBase {
  constructor() {
    super();
    this.field.on('loaded', () => this.applyKeyboard());
  }

  applyKeyboard() {
    const tf = this.field.nativeViewProtected as UITextField;
    if (!tf) return;
    tf.textContentType = UITextContentTypeOneTimeCode;
    tf.keyboardType = this.type === 'text' ? UIKeyboardType.ASCIICapable : UIKeyboardType.NumberPad;
    tf.tintColor = UIColor.clearColor;
    tf.autocorrectionType = UITextAutocorrectionType.No;
  }
}
