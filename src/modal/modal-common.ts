import { Application, type View } from '@nativescript/core';

/** Options mirror Ionic's `modalController.create()`. */
export interface IonModalOptions {
  /** The view to show, or a factory that builds it. */
  content: View | (() => View);
  /**
   * Sheet modal: fractions of the screen height the sheet snaps to, e.g. `[0, 0.5, 1]`.
   * Including `0` lets the user swipe the sheet away. Leave out for a regular card modal.
   */
  breakpoints?: number[];
  initialBreakpoint?: number;
  /** Show the drag handle on sheet modals (default true). */
  handle?: boolean;
  /**
   * Ionic 9: `cycle` (default) makes tapping the sheet handle move to the next breakpoint, `none` makes it inert.
   * On iOS the grabber is UIKit's own and behaves as the system does; on Android the tap is handled here.
   */
  handleBehavior?: 'cycle' | 'none';
  /** `false` blocks swipe, back-button and backdrop dismissal (default true). */
  canDismiss?: boolean;
  /** Available to the content as `bindingContext`, like `componentProps`. */
  componentProps?: any;
  /** View to present from. Defaults to the app's root view, which is always attached (a framework's current page may not be). */
  presentingElement?: View;
}

export interface IonModalResult<T = any> {
  data?: T;
  role?: string;
}

export interface IonModalPlatformHandle {
  close(): void;
}

/** What `modalController.create()` returns: same methods as Ionic's HTMLIonModalElement. */
export class IonModal<T = any> {
  private handle?: IonModalPlatformHandle;
  private state: 'created' | 'open' | 'closing' | 'closed' = 'created';
  private result: IonModalResult<T> = { role: 'backdrop' };
  private resolveDismiss!: (r: IonModalResult<T>) => void;
  private readonly dismissed = new Promise<IonModalResult<T>>((resolve) => (this.resolveDismiss = resolve));
  readonly content: View;

  constructor(
    readonly options: IonModalOptions,
    private readonly presenter: (modal: IonModal<T>, onClosed: () => void) => IonModalPlatformHandle,
  ) {
    this.content = typeof options.content === 'function' ? options.content() : options.content;
    if (options.componentProps) this.content.bindingContext = options.componentProps;
  }

  get isSheet() {
    return !!this.options.breakpoints?.length;
  }

  get parent(): View {
    return this.options.presentingElement ?? Application.getRootView();
  }

  /** True between `present()` and the modal leaving the screen. */
  get isOpen() {
    return this.state === 'open' || this.state === 'closing';
  }

  async present(): Promise<void> {
    // A modal is presented once, like Ionic's element: a closed modal is not shown again.
    if (this.state !== 'created') return;
    this.state = 'open';
    this.handle = this.presenter(this, () => {
      this.state = 'closed';
      this.handle = undefined;
      this.resolveDismiss(this.result);
    });
  }

  /** Closes the modal. `role` is undefined unless given, as in Ionic. False when there is nothing to close. */
  async dismiss(data?: T, role?: string): Promise<boolean> {
    if (this.state === 'created') {
      // Never presented: retire it, so whoever built the content can release it.
      this.state = 'closed';
      this.resolveDismiss({ data, role });
      return false;
    }
    if (this.state !== 'open' || !this.handle) return false;
    this.state = 'closing';
    this.result = { data, role };
    this.handle.close();
    return true;
  }

  onDidDismiss(): Promise<IonModalResult<T>> {
    return this.dismissed;
  }
}

/**
 * The breakpoint a sheet opens at: `initialBreakpoint` when it is one of the non-zero breakpoints,
 * otherwise the lowest non-zero one (0 means "swiped away", so a sheet cannot open there).
 */
export function initialStop(breakpoints: number[] = [], initialBreakpoint?: number): number | undefined {
  const stops = breakpoints.filter((b) => b > 0).sort((a, b) => a - b);
  return initialBreakpoint !== undefined && stops.includes(initialBreakpoint) ? initialBreakpoint : stops[0];
}

/** Regular (non-sheet) modal, shared by both platforms: NativeScript's native modal presentation. */
export function presentCardModal(modal: IonModal, onClosed: () => void, ios?: { presentationStyle?: number }): IonModalPlatformHandle {
  modal.parent.showModal(modal.content, {
    context: modal.options.componentProps,
    closeCallback: onClosed,
    fullscreen: !ios,
    animated: true,
    ios,
    cancelable: modal.options.canDismiss !== false,
  });
  return { close: () => modal.content.closeModal() };
}
