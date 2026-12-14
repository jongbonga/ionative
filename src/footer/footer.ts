import { CSSType, Color, GridLayout, isIOS, type View } from '@nativescript/core';
import { isDarkMode, styleDefault } from '../common/theme';

/**
 * `<IonFooter>`: a bar under the page content, styled like Ionic's footer toolbar (a translucent bar with a
 * hairline on iOS, an elevated surface on Android). Put it after the content in a layout, e.g. a
 * `GridLayout rows="*, auto"`. Its children are laid out in a row: the first `slot="start"`, then the rest,
 * then `slot="end"` (`<IonToolbar>` is reserved for the navigation bar, so content goes in directly).
 */
@CSSType('IonFooter')
export class IonFooter extends GridLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-footer');
    this.columns = 'auto, *, auto';
    this.minHeight = isIOS ? 44 : 56;
    this.padding = '4 8';
    this.verticalAlignment = 'bottom';
    if (isIOS) this.style.borderTopWidth = 0.55;
    else this.androidElevation = 4;
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  /** Ionic's toolbar colors for light and dark, unless the app's CSS set its own; re-applied on a theme change. */
  refreshIonStyle(): void {
    const dark = isDarkMode();
    if (isIOS) {
      styleDefault(this, 'backgroundColor', new Color(dark ? '#1c1c1d' : '#f7f7f7'));
      styleDefault(this, 'borderTopColor', new Color(dark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'));
    } else styleDefault(this, 'backgroundColor', new Color(dark ? '#1f1f1f' : '#ffffff'));
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    const slot = (child as any).slot;
    GridLayout.setColumn(child, slot === 'start' ? 0 : slot === 'end' ? 2 : 1);
    child.verticalAlignment = 'middle';
  }
}
