import { IonMenuBase, type IonMenuHandle } from './menu-common';
export * from './menu-common';
/** `<IonMenu>`: Material SideSheetDialog (Android), a slide-in panel over the window (iOS). */
export declare class IonMenu extends IonMenuBase {
  protected present(opened: () => void, closed: () => void): IonMenuHandle;
}
