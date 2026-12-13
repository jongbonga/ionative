import { IonSelectBase } from './select-common';
export * from './select-common';
/** `<IonSelect>`: popover is a UIMenu on iOS and a PopupMenu on Android; alert and action sheet use the overlays. */
export declare class IonSelect extends IonSelectBase {
  protected openPopover(): void;
}
