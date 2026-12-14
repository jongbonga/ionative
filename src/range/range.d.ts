import { IonRangeBase } from './range-common';
export * from './range-common';
/** `<IonRange>`: UISlider (a custom two-knob control with `dualKnobs`) on iOS, Material RangeSlider on Android. */
export declare class IonRange extends IonRangeBase {
  sync(): void;
  refreshIonStyle(): void;
}
