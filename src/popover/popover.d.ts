import { IonOverlay } from '../common/overlay';
import type { IonPopoverOptions } from './popover-common';
export * from './popover-common';
/** Ionic's `popoverController`: a UIKit popover (kept a popover on iPhone), an elevated Android `PopupWindow`. */
export declare const popoverController: { create(options: IonPopoverOptions): Promise<IonOverlay<IonPopoverOptions>> };
