import { CSSType, Color, GridLayout, Property, booleanConverter, type View } from '@nativescript/core';
import { ionBackgroundColor, isDarkMode } from '../common/theme';
import { menuController, type IonMenuBase } from '../menu/menu';

const breakpoints: Record<string, number> = { xs: 0, sm: 576, md: 768, lg: 992, xl: 1200 };

/**
 * `<IonSplitPane when="md">` holding an `<IonMenu>` and the main content: when the pane is at least as wide
 * as `when` (Ionic's breakpoints, a width, or a boolean), the start menu is shown inline beside the content and
 * disabled as an overlay; narrower, it goes back to being a side menu. Fires `ionSplitPaneVisible`.
 * Neither platform has a split view that hosts NativeScript pages, so the pane is a two-column layout.
 */
@CSSType('IonSplitPane')
export class IonSplitPane extends GridLayout {
  declare when: string | boolean;
  declare disabled: boolean;
  private menu?: IonMenuBase;
  private visible = false;

  constructor() {
    super();
    this.cssClasses.add('ion-split-pane');
    this.columns = 'auto, *';
    this.on('layoutChanged', () => this.update());
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    if (child !== this.menu) GridLayout.setColumn(child, 1);
  }

  private get breakpoint() {
    const when = this.when;
    if (when === true || when === 'true' || when === '') return 0;
    if (when === false || when === 'false') return Infinity;
    return breakpoints[when as string] ?? (Number(when) || breakpoints.lg);
  }

  async update() {
    const width = this.getActualSize().width;
    const show = !this.disabled && width > 0 && width >= this.breakpoint;
    if (show === this.visible) return;
    this.visible = show;
    const menu = (this.menu ??= (await menuController.get('start')) as IonMenuBase | undefined);
    if (!menu) return;
    if (show) {
      await menu.close();
      menu.disabled = true;
      menu.width = Math.max(270, Math.min(width * 0.28, 400));
      menu.translateX = 0;
      if (!menu.style.backgroundColor) menu.style.backgroundColor = ionBackgroundColor(this);
      menu.style.borderRightWidth = 0.5;
      menu.style.borderRightColor = new Color(isDarkMode() ? 'rgba(255, 255, 255, 0.13)' : 'rgba(0, 0, 0, 0.13)');
      GridLayout.setColumn(menu, 0);
      this.insertChild(menu, 0);
    } else {
      this.removeChild(menu);
      menu.style.borderRightWidth = 0;
      menu.disabled = false;
    }
    this.notify({ eventName: 'ionSplitPaneVisible', object: this, visible: show, detail: { visible: show } });
  }
}
new Property<IonSplitPane, string | boolean>({ name: 'when', defaultValue: 'lg', valueChanged: (p) => p.update() }).register(IonSplitPane);
new Property<IonSplitPane, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: (p) => p.update() }).register(IonSplitPane);
