import { CSSType, Property, Screen, StackLayout, View, booleanConverter } from '@nativescript/core';
import { WeakRegistry } from '../common/weak-registry';
import { menuButtonHandler } from '../toolbar/toolbar-common';

export interface IonMenuHandle {
  close(): void;
}

// Weak: a menu whose page is gone must not be kept alive (or found) by the controller.
const registry = new WeakRegistry<IonMenuBase>();

/**
 * `<IonMenu>`: a side menu presented over the whole screen, navigation bar included
 * (Material SideSheetDialog on Android, a slide-in panel on iOS). Like Ionic, open it with
 * `menuController` or `<IonMenuButton>`; it fires `ionWillOpen`, `ionDidOpen`, `ionWillClose`, `ionDidClose`.
 */
@CSSType('IonMenu')
export abstract class IonMenuBase extends StackLayout {
  side: 'start' | 'end' = 'start';
  menuId?: string;
  /** Ionic's `type`: the menu slides over the page (`overlay`), pushes it aside (`push`), or the page slides off it (`reveal`). */
  type: 'overlay' | 'push' | 'reveal' = 'overlay';
  declare disabled: boolean;
  /** Ionic's `swipeGesture`: a swipe in from the menu's edge of the screen opens it. */
  declare swipeGesture: boolean;
  protected handle?: IonMenuHandle;
  private closing = false;
  private onClosed?: () => void;

  constructor() {
    super();
    this.cssClasses.add('ion-menu');
    registry.add(this);
  }

  /** Ionic's menu width: 304, leaving at least 56 of the page visible. */
  protected get menuWidth() {
    return Math.min(304, Screen.mainScreen.widthDIPs - 56);
  }

  get isOpen() {
    return !!this.handle;
  }

  open(): Promise<boolean> {
    if (this.handle || this.disabled) return Promise.resolve(false);
    this.closing = false;
    this.notify({ eventName: 'ionWillOpen', object: this });
    return new Promise((resolve) => {
      this.handle = this.present(
        () => {
          this.notify({ eventName: 'ionDidOpen', object: this });
          resolve(true);
        },
        () => {
          this.handle = undefined;
          this.notify({ eventName: 'ionDidClose', object: this });
          this.onClosed?.();
          this.onClosed = undefined;
        },
      );
    });
  }

  close(): Promise<boolean> {
    if (!this.handle) return Promise.resolve(false);
    return new Promise((resolve) => {
      this.onClosed = () => resolve(true);
      this.willClose();
      this.handle!.close();
    });
  }

  toggle() {
    return this.isOpen ? this.close() : this.open();
  }

  /** Fires `ionWillClose` once, whether closed from code, the scrim or the back button. */
  protected willClose() {
    if (this.closing) return;
    this.closing = true;
    this.notify({ eventName: 'ionWillClose', object: this });
  }

  /** Removes the menu from `menuController`, e.g. when its page is destroyed. */
  destroy() {
    registry.delete(this);
  }

  protected abstract present(opened: () => void, closed: () => void): IonMenuHandle;
}

export const disabledProperty = new Property<IonMenuBase, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter });
disabledProperty.register(IonMenuBase);
new Property<IonMenuBase, boolean>({ name: 'swipeGesture', defaultValue: true, valueConverter: booleanConverter }).register(IonMenuBase);

/** The menu whose `menuId` or `side` matches, else (as in Ionic) the enabled start menu, else any enabled one. */
function find(menu?: string) {
  const enabled = registry.values().filter((m) => !m.disabled);
  if (menu) return enabled.filter((m) => m.menuId === menu || m.side === menu).at(-1);
  return enabled.filter((m) => m.side === 'start').at(-1) ?? enabled.at(-1);
}

/** The enabled menu with a swipe gesture on this side, for the platform's edge swipe. */
export function swipeMenu(side: 'start' | 'end') {
  return registry.values().filter((m) => !m.disabled && m.swipeGesture && m.side === side).at(-1);
}

/** Ionic's `menuController`. */
export const menuController = {
  open: async (menu?: string) => (await find(menu)?.open()) ?? false,
  close: async (menu?: string) => (await (menu ? find(menu) : registry.values().find((m) => m.isOpen))?.close()) ?? false,
  toggle: async (menu?: string) => (await find(menu)?.toggle()) ?? false,
  isOpen: async (menu?: string) => (menu ? !!find(menu)?.isOpen : registry.values().some((m) => m.isOpen)),
  enable: async (enable: boolean, menu?: string) => {
    const m = registry.values().filter((m) => !menu || m.menuId === menu || m.side === menu).at(-1);
    if (m) m.disabled = !enable;
    return m;
  },
  get: async (menu?: string) => find(menu),
  swipeGesture: async (enable: boolean, menu?: string) => {
    const m = find(menu);
    if (m) m.swipeGesture = enable;
    return m;
  },
};
menuButtonHandler.toggle = (menu) => menuController.toggle(menu);

/** `<IonMenuToggle>`: tapping any child toggles the menu (`menu` attribute picks one, as in Ionic). */
@CSSType('IonMenuToggle')
export class IonMenuToggle extends StackLayout {
  menu?: string;
  // Deferred so the tapped child's own tap handlers run before the menu tears its views down.
  private onTap = () => setTimeout(() => menuController.toggle(this.menu));

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    child.on('tap', this.onTap);
  }
  _unregisterLayoutChild(child: View) {
    super._unregisterLayoutChild(child);
    child.off('tap', this.onTap);
  }
}
