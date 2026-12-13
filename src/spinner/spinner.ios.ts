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
    // Like Ionic (currentColor), an uncolored spinner takes the text color.
    view.color = this.ionColor ? resolveIonColor(this, this.ionColor).base.ios : (this.style.color?.ios ?? UIColor.labelColor);
    view.transform = this.small ? CGAffineTransformMakeScale(0.75, 0.75) : CGAffineTransformIdentity;
    view.hidesWhenStopped = false;
    if (this.paused) view.stopAnimating();
    else view.startAnimating();
  }
}
