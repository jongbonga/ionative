import { Utils } from '@nativescript/core';
import { IonProgressBarBase } from './progress-bar-common';
import { resolveIonColor, withAlpha } from '../common/color';
export * from './progress-bar-common';

const ANIMATION_KEY = 'ion-indeterminate';

/**
 * iOS: UIProgressView. UIKit has no indeterminate linear bar, so indeterminate mode
 * slides a tinted CALayer across the track with Core Animation (like Ionic's ios mode).
 */
export class IonProgressBar extends IonProgressBarBase {
  private bar?: CALayer;

  createNativeView(): any {
    return UIProgressView.alloc().initWithProgressViewStyle(UIProgressViewStyle.Default);
  }

  protected applyNativeStyle(): void {
    const view = this.nativeViewProtected as unknown as UIProgressView;
    const { base } = resolveIonColor(this, this.ionColor);
    view.progressTintColor = base.ios;
    view.trackTintColor = withAlpha(base, 0.2).ios;

    if (this.type === 'indeterminate') {
      view.setProgressAnimated(0, false);
      this.startIndeterminate(view, base.ios);
    } else {
      this.stopIndeterminate();
      view.setProgressAnimated(this.clampedValue, true);
    }
  }

  onLayout(left: number, top: number, right: number, bottom: number): void {
    super.onLayout(left, top, right, bottom);
    if (this.type === 'indeterminate') this.refreshIonStyle();
  }

  private startIndeterminate(view: UIProgressView, color: UIColor) {
    const width = Utils.layout.toDeviceIndependentPixels(this.getMeasuredWidth());
    const height = view.bounds.size.height || 4;
    if (!this.bar) {
      this.bar = CALayer.layer();
      view.layer.addSublayer(this.bar);
      view.clipsToBounds = true;
    }
    this.bar.backgroundColor = color.CGColor;
    this.bar.cornerRadius = height / 2;
    this.bar.frame = CGRectMake(0, 0, width * 0.4, height);
    this.bar.removeAnimationForKey(ANIMATION_KEY);
    const slide = CABasicAnimation.animationWithKeyPath('position.x');
    slide.fromValue = -width * 0.2;
    slide.toValue = width * 1.2;
    slide.duration = 1.5;
    slide.repeatCount = Number.POSITIVE_INFINITY;
    // Core Animation drops animations when the app goes to the background or the view leaves the window;
    // keeping it attached lets it resume by itself.
    slide.removedOnCompletion = false;
    slide.timingFunction = CAMediaTimingFunction.functionWithName(kCAMediaTimingFunctionEaseInEaseOut);
    this.bar.addAnimationForKey(slide, ANIMATION_KEY);
  }

  private stopIndeterminate() {
    this.bar?.removeFromSuperlayer();
    this.bar = undefined;
  }

  disposeNativeView(): void {
    this.stopIndeterminate();
    super.disposeNativeView();
  }
}
