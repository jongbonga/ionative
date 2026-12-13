import { CSSType, Color, Image, Label, Property, StackLayout, WrapLayout, booleanConverter, isIOS, type View } from '@nativescript/core';
import { resolveIonColor, withAlpha } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';
import { chevronForwardOutline } from '../icon/builtin';
import { iconView } from '../icon/icon-render';

/** Ionic's separator: chevron-forward-outline in ios mode, a `/` in md mode. */
function separatorView(): Label | Image {
  if (isIOS) return iconView(chevronForwardOutline, 16);
  const label = new Label();
  label.text = '/';
  return label;
}

const setGlyphColor = (view: Label | Image, color: Color) => (view instanceof Image ? (view.tintColor = color) : ((view as Label).color = color));

/**
 * `<IonBreadcrumb>Home</IonBreadcrumb>`: a tappable crumb followed by its separator (a chevron on iOS, `/` on Android,
 * as Ionic's ios and md modes draw). The last crumb of `<IonBreadcrumbs>` is the active one.
 */
@CSSType('IonBreadcrumb')
export class IonBreadcrumb extends StackLayout {
  declare text: string;
  declare active: boolean;
  declare disabled: boolean;
  readonly label = new Label();
  readonly separator = separatorView();
  /** Shown after this crumb when `<IonBreadcrumbs maxItems>` hides the ones that follow. */
  readonly collapsed = new Label();
  readonly collapsedSeparator = separatorView();

  constructor() {
    super();
    this.cssClasses.add('ion-breadcrumb');
    this.orientation = 'horizontal';
    this.verticalAlignment = 'middle';
    this.label.padding = '4 0';
    this.separator.margin = '0 8';
    this.collapsed.text = '…';
    this.collapsed.padding = '2 8';
    this.collapsed.borderRadius = 2;
    this.collapsed.on('tap', () => this.parent?.notify({ eventName: 'ionCollapsedClick', object: this.parent }));
    this.collapsedSeparator.margin = '0 8';
    for (const v of [this.label, this.separator, this.collapsed, this.collapsedSeparator]) this.addChild(v);
    this.showCollapsed(false);
  }

  showCollapsed(show: boolean) {
    this.collapsed.visibility = this.collapsedSeparator.visibility = show ? 'visible' : 'collapse';
  }
}
new Property<IonBreadcrumb, string>({ name: 'text', valueChanged: (b, _o, v) => (b.label.text = v) }).register(IonBreadcrumb);
for (const name of ['active', 'disabled'])
  new Property<IonBreadcrumb, boolean>({ name, valueConverter: booleanConverter, valueChanged: (b) => (b.parent as IonBreadcrumbs)?.refresh?.() }).register(IonBreadcrumb);

/**
 * `<IonBreadcrumbs color maxItems itemsBeforeCollapse itemsAfterCollapse>`: Ionic's breadcrumb trail.
 * Collapsed crumbs are replaced by `…`, which fires `ionCollapsedClick`. Same view on both platforms.
 */
@CSSType('IonBreadcrumbs')
export class IonBreadcrumbs extends WrapLayout {
  declare ionColor: string;
  declare maxItems?: number;
  declare itemsBeforeCollapse: number;
  declare itemsAfterCollapse: number;

  constructor() {
    super();
    this.cssClasses.add('ion-breadcrumbs');
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    this.refresh();
  }

  _unregisterLayoutChild(child: View) {
    super._unregisterLayoutChild(child);
    this.refresh();
  }

  onLoaded() {
    super.onLoaded();
    this.refresh();
  }

  refreshIonStyle() {
    this.refresh();
  }

  refresh() {
    // Not eachLayoutChild: it skips the collapsed crumbs.
    const crumbs: IonBreadcrumb[] = [];
    this.eachChildView((c) => (c instanceof IonBreadcrumb && crumbs.push(c), true));
    const text = new Color(this.style.getCssVariable('--ion-text-color') || '#000000');
    const tone = this.ionColor ? resolveIonColor(this, this.ionColor).base : withAlpha(text, 0.6);
    const max = Number(this.maxItems) || 0;
    const before = Number(this.itemsBeforeCollapse ?? 1), after = Number(this.itemsAfterCollapse ?? 1);
    const collapse = max > 0 && crumbs.length > max && before + after < crumbs.length;
    crumbs.forEach((c, i) => {
      const last = i === crumbs.length - 1;
      const active = c.active ?? last;
      const hidden = collapse && i >= before && i < crumbs.length - after;
      c.visibility = hidden ? 'collapse' : 'visible';
      c.showCollapsed(collapse && i === before - 1);
      c.collapsed.backgroundColor = withAlpha(text, 0.08);
      c.separator.visibility = last ? 'collapse' : 'visible';
      setGlyphColor(c.separator, withAlpha(text, 0.4));
      setGlyphColor(c.collapsedSeparator, withAlpha(text, 0.4));
      c.label.color = active ? (this.ionColor ? resolveIonColor(this, this.ionColor).base : text) : tone;
      c.label.fontWeight = active ? '600' : 'normal';
      c.opacity = c.disabled ? 0.5 : 1;
      c.isUserInteractionEnabled = !c.disabled;
    });
  }
}
makeIonColorProperty(IonBreadcrumbs);
for (const name of ['maxItems', 'itemsBeforeCollapse', 'itemsAfterCollapse'])
  new Property<IonBreadcrumbs, number>({ name, valueChanged: (b) => b.refresh() }).register(IonBreadcrumbs);
