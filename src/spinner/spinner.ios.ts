import { IonSpinnerBase } from './spinner-common';
import { resolveIonColor } from '../common/color';
export * from './spinner-common';

/** iOS: UIActivityIndicatorView (Ionic's ios default is this "lines" spinner). */
export class IonSpinner extends IonSpinnerBase {
  createNativeView(): any {
    return UIActivityIndicatorView.alloc().initWithActivityIndicatorStyle(UIActivityIndicatorViewStyle.Medium);
  }

  protected applyNativeStyle(): void {
    const view = this.nativeViewProtected as UIActivityIndicatorView;
    // Ionic's ios spinner is grey unless a color is set.
    view.color = this.ionColor ? resolveIonColor(this, this.ionColor).base.ios : UIColor.secondaryLabelColor;
    view.transform = this.small ? CGAffineTransformMakeScale(0.75, 0.75) : CGAffineTransformIdentity;
    if (this.paused) view.stopAnimating();
    else view.startAnimating();
    view.hidesWhenStopped = false;
  }
}
