import { IonSegmentBase } from './segment-common';
export * from './segment-common';
/** `<IonSegment>`: UISegmentedControl on iOS, MaterialButtonToggleGroup on Android. */
export declare class IonSegment extends IonSegmentBase {
  protected buildNative(): void;
  protected syncSelection(): void;
  protected applyNativeStyle(): void;
}
