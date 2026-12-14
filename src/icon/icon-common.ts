import { CSSType, Image, Property, isIOS } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { resolveIcon, type IconMode, type IconRef } from './ionicons';

/** Ionic's mode for icon lookups: `ios` on iOS, `md` on Android. */
export const iconMode: IconMode = isIOS ? 'ios' : 'md';

/**
 * The SVG to draw for an icon name, SVG data or `<IonIcon>`-like `{ name, icon, ios, md }`, resolved for this
 * platform's mode through the `addIcons` registry. Undefined (with one warning) when it isn't registered.
 */
export function iconSvg(ref: IconRef | string | undefined | null): string | undefined {
  return ref ? resolveIcon(ref, iconMode) : undefined;
}

/** What an `<IonIcon>` child names, for components that take one (buttons, tab buttons, FAB buttons). */
export function iconRefOf(view: any): IconRef | undefined {
  if (!view) return undefined;
  const ios = view.iosIcon ?? (typeof view.ios === 'string' ? view.ios : undefined);
  const ref: IconRef = { name: view.name, icon: view.icon, ios, md: view.md };
  return ref.name || ref.icon || ref.ios || ref.md ? ref : undefined;
}

/**
 * `<IonIcon name="heart">`: an Ionicon, drawn natively and tinted, with Ionic's API: `name`, `icon` (SVG data
 * such as `[icon]="heart"`), `ios` / `md` (a name per mode), `size` (`small` / `large`) and `color`. Without
 * `color` it takes the text color, as `currentColor` does in Ionic. Register icons first with `addIcons`.
 */
@CSSType('IonIcon')
export abstract class IonIconBase extends Image {
  declare ionColor: string;
  declare name: string;
  declare icon: IconRef['icon'];
  /** Ionic's `md`: the icon name to use in md mode (Android). */
  declare md: string;
  /** Ionic's `ios` attribute, kept here because `ios` itself is NativeScript's native-view accessor. */
  iosIcon?: string;
  declare size: 'small' | 'large' | undefined;

  constructor() {
    super();
    this.cssClasses.add('ion-icon');
    this.stretch = 'aspectFit';
  }

  /**
   * NativeScript's `ios` (the native view) stays as it is for reads; writing a string sets Ionic's `ios`
   * attribute (`<IonIcon ios="heart-outline" md="heart-sharp">`), the icon name used in ios mode.
   */
  // @ts-ignore: an accessor pair over View's getter, typed as View types it.
  get ios(): any {
    // @ts-ignore: View declares `ios` as a field in its typings, but it is a prototype getter at runtime.
    return super.ios;
  }
  set ios(value: any) {
    if (value === undefined || value === null || typeof value === 'string') {
      this.iosIcon = value ?? undefined;
      this.refreshIonStyle();
    }
  }

  /** The SVG for this platform's mode, or undefined if nothing registered matches. */
  get svg(): string | undefined {
    return iconSvg(iconRefOf(this));
  }

  /** Points / dp to draw at: the larger of a numeric width or height, else Ionic's sizes (small 18, large 32, default 24). */
  get drawSize(): number {
    const w = typeof this.width === 'number' ? this.width : 0;
    const h = typeof this.height === 'number' ? this.height : 0;
    return Math.max(w, h) || (this.size === 'small' ? 18 : this.size === 'large' ? 32 : 24);
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  abstract refreshIonStyle(): void;
}
const refresh = (t: IonIconBase) => t.refreshIonStyle();
new Property<IonIconBase, string>({ name: 'name', valueChanged: refresh }).register(IonIconBase);
new Property<IonIconBase, IconRef['icon']>({ name: 'icon', valueChanged: refresh }).register(IonIconBase);
new Property<IonIconBase, string>({ name: 'md', valueChanged: refresh }).register(IonIconBase);
new Property<IonIconBase, IonIconBase['size']>({
  name: 'size',
  valueChanged: (t, old, value) => {
    if (old) t.cssClasses.delete(`icon-${old}`);
    if (value) t.cssClasses.add(`icon-${value}`);
    t._onCssStateChange();
    t.refreshIonStyle();
  },
}).register(IonIconBase);
makeIonColorProperty(IonIconBase);
