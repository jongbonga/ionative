import { Frame, type View } from '@nativescript/core';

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
  /** `false` blocks swipe, back-button and backdrop dismissal (default true). */
  canDismiss?: boolean;
  /** Available to the content as `bindingContext`, like `componentProps`. */
  componentProps?: any;
  /** View to present from. Defaults to the current page. */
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
    const parent = this.options.presentingElement ?? Frame.topmost()?.currentPage;
    if (!parent) throw new Error('IonModal: no page to present from. Pass presentingElement.');
    return parent;
  }

  async present(): Promise<void> {
    if (this.handle) return;
    this.handle = this.presenter(this, () => this.resolveDismiss(this.result));
  }

  async dismiss(data?: T, role = 'cancel'): Promise<boolean> {
    if (!this.handle) return false;
    this.result = { data, role };
    this.handle.close();
    return true;
  }

  onDidDismiss(): Promise<IonModalResult<T>> {
    return this.dismissed;
  }
}

/** Regular (non-sheet) modal, shared by both platforms: NativeScript's native modal presentation. */
export function presentCardModal(modal: IonModal, onClosed: () => void, ios?: { presentationStyle?: number }): IonModalPlatformHandle {
  modal.parent.showModal(modal.content, {
    context: modal.options.componentProps,
    closeCallback: onClosed,
    fullscreen: !ios,
    animated: true,
    ios,
    android: { cancelable: modal.options.canDismiss !== false },
  });
  return { close: () => modal.content.closeModal() };
}
