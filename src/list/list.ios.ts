import { Color, Image, ImageSource, type View } from '@nativescript/core';
import { chevronForward } from '../icon/builtin';
import { ioniconImage } from '../icon/icon-render';
import { IonItemBase, IonListBase } from './list-common';
export * from './list-common';

/** iOS: plain list, or `inset` for the rounded inset-grouped card (radius and margins from CSS). */
export class IonList extends IonListBase {
  protected applyNativeStyle(): void {
    (this.nativeViewProtected as UIView).clipsToBounds = this.inset;
  }
}

/** iOS: a grouped-table cell: secondary grouped background, hairline separator, chevron for button items. */
export class IonItem extends IonItemBase {
  protected defaultDetail = true;
  private separator = CALayer.layer();

  constructor() {
    super();
    this.on('touch', (args: any) => {
      if (!this.button) return;
      if (args.action === 'down' || args.action === 'move') this.style.backgroundColor = Color.fromIosColor(UIColor.systemFillColor);
      else this.refreshIonStyle();
    });
  }

  private get cellColor() {
    return this.ionColor ? null : UIColor.secondarySystemGroupedBackgroundColor;
  }

  protected createChevron(): View {
    const chevron = new Image();
    // Ionic's detail icon: chevron-forward at 20.
    chevron.imageSource = new ImageSource(ioniconImage(chevronForward, 20));
    chevron.width = 20;
    chevron.height = 20;
    chevron.tintColor = Color.fromIosColor(UIColor.tertiaryLabelColor);
    return chevron;
  }

  protected applyNativeStyle(): void {
    const view = this.nativeViewProtected as UIView;
    // Through NativeScript's style, which owns the view's background.
    if (this.cellColor) this.style.backgroundColor = Color.fromIosColor(this.cellColor);
    if (!this.separator.superlayer) view.layer.addSublayer(this.separator);
    // A CGColor is fixed: resolve the dynamic color for this view's light / dark appearance.
    this.separator.backgroundColor = UIColor.separatorColor.resolvedColorWithTraitCollection(view.traitCollection).CGColor;
    this.separator.hidden = this.resolvedLines === 'none';
    this.layoutSeparator();
  }

  onLayout(left: number, top: number, right: number, bottom: number): void {
    super.onLayout(left, top, right, bottom);
    this.layoutSeparator();
  }

  // A hairline along the bottom; `inset` starts it at the content, like UITableView.
  private layoutSeparator() {
    const bounds = (this.nativeViewProtected as UIView)?.bounds;
    if (!bounds) return;
    const inset = this.resolvedLines === 'inset' ? this.effectivePaddingLeft / UIScreen.mainScreen.scale : 0;
    const hairline = 1 / UIScreen.mainScreen.scale;
    this.separator.frame = CGRectMake(inset, bounds.size.height - hairline, bounds.size.width - inset, hairline);
  }
}
