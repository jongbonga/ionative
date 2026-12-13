import { IonDatetimeBase, IonDatetimeButtonBase } from './datetime-common';
export * from './datetime-common';
/** `<IonDatetime>`: inline UIDatePicker on iOS; DatePicker / TimePicker / NumberPickers on Android. */
export declare class IonDatetime extends IonDatetimeBase {
  sync(): void;
  refreshIonStyle(): void;
}
/** `<IonDatetimeButton>`: compact UIDatePicker on iOS; MaterialDatePicker + MaterialTimePicker on Android. */
export declare class IonDatetimeButton extends IonDatetimeButtonBase {
  sync(): void;
}
