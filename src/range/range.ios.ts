import { resolveIonColor } from '../common/color';
import { IonRangeBase } from './range-common';
export * from './range-common';

@NativeClass()
class RangeTarget extends NSObject {
  static ObjCExposedMethods = {
    changed: { returns: interop.types.void, params: [UISlider] },
    start: { returns: interop.types.void, params: [UISlider] },
    end: { returns: interop.types.void, params: [UISlider] },
  };
  owner?: WeakRef<IonRange>;
  changed(s: UISlider) {
    (this.owner?.deref() as any)?.sliderChanged(s.value);
  }
  start() {
    (this.owner?.deref() as any)?.knobStart();
  }
  end() {
    (this.owner?.deref() as any)?.knobEnd();
  }
}

/** UIKit has no two-thumb slider: a small UIControl with a track, a filled span and two knobs. */
@NativeClass()
class DualKnobSlider extends UIControl {
  static ObjCExposedMethods = { pan: { returns: interop.types.void, params: [UIPanGestureRecognizer] } };
  // Native classes don't run field initializers: everything is set up in create().
  /** Knob positions, 0..1. */
  a!: number;
  b!: number;
  tint!: UIColor;
  owner?: WeakRef<IonRange>;
  private active!: number;
  private track!: CALayer;
  private fill!: CALayer;
  private knobs!: UIView[];

  static create() {
    const s = DualKnobSlider.new() as DualKnobSlider;
    s.a = 0;
    s.b = 1;
    s.active = -1;
    s.tint = UIColor.systemBlueColor;
    s.track = CALayer.new();
    s.fill = CALayer.new();
    s.knobs = [UIView.new(), UIView.new()];
    s.addGestureRecognizer(UIPanGestureRecognizer.alloc().initWithTargetAction(s, 'pan'));
    s.track.backgroundColor = UIColor.systemFillColor.CGColor;
    s.track.cornerRadius = 2;
    s.fill.cornerRadius = 2;
    s.layer.addSublayer(s.track);
    s.layer.addSublayer(s.fill);
    for (const k of s.knobs) {
      k.backgroundColor = UIColor.whiteColor;
      k.layer.cornerRadius = 14;
      k.layer.shadowOpacity = 0.25;
      k.layer.shadowRadius = 4;
      k.layer.shadowOffset = CGSizeMake(0, 2);
      k.userInteractionEnabled = false;
      s.addSubview(k);
    }
    return s;
  }

  private get span() {
    return Math.max(1, this.bounds.size.width - 28);
  }

  layoutSubviews() {
    super.layoutSubviews();
    const { width, height } = this.bounds.size;
    const mid = height / 2;
    const [lo, hi] = [Math.min(this.a, this.b), Math.max(this.a, this.b)];
    this.track.frame = CGRectMake(14, mid - 2, width - 28, 4);
    this.fill.frame = CGRectMake(14 + lo * this.span, mid - 2, (hi - lo) * this.span, 4);
    this.fill.backgroundColor = this.tint.CGColor;
    this.knobs[0].frame = CGRectMake(this.a * this.span, mid - 14, 28, 28);
    this.knobs[1].frame = CGRectMake(this.b * this.span, mid - 14, 28, 28);
  }

  sizeThatFits(size: CGSize) {
    return CGSizeMake(size.width, 44);
  }

  private at(x: number) {
    return Math.min(1, Math.max(0, (x - 14) / this.span));
  }

  /**
   * Dragged with a pan recognizer rather than UIControl tracking, so the drag wins over
   * iOS 26's full-width back swipe (which otherwise pops the page).
   */
  pan(g: UIPanGestureRecognizer) {
    const x = this.at(g.locationInView(this).x);
    const owner = this.owner?.deref() as any;
    if (g.state === UIGestureRecognizerState.Began) {
      this.active = Math.abs(x - this.a) <= Math.abs(x - this.b) ? 0 : 1;
      // Ionic 9.1: tell which knob is held. The knob at the smaller position is the lower one.
      const lowerIsA = this.a <= this.b;
      owner?.knobStart(this.active === 0 === lowerIsA ? 'lower' : 'upper');
    }
    if (this.active === 0) this.a = x;
    else this.b = x;
    owner?.dualChanged(this.a, this.b);
    this.setNeedsLayout();
    if (g.state === UIGestureRecognizerState.Ended || g.state === UIGestureRecognizerState.Cancelled) {
      this.active = -1;
      owner?.knobEnd();
    }
  }
}

/** iOS: UISlider, or a two-knob control with `dualKnobs`. `pin` and `ticks` aren't drawn on iOS. */
export class IonRange extends IonRangeBase {
  private target?: RangeTarget;
  private dual = false;

  createNativeView() {
    this.dual = this.dualKnobs;
    if (this.dual) {
      const s = DualKnobSlider.create();
      s.owner = new WeakRef(this);
      return s;
    }
    const s = UISlider.new();
    this.target = RangeTarget.new() as RangeTarget;
    this.target.owner = new WeakRef(this);
    s.addTargetActionForControlEvents(this.target, 'changed', UIControlEvents.ValueChanged);
    s.addTargetActionForControlEvents(this.target, 'start', UIControlEvents.TouchDown);
    s.addTargetActionForControlEvents(this.target, 'end', UIControlEvents.TouchUpInside | UIControlEvents.TouchUpOutside | UIControlEvents.TouchCancel);
    return s;
  }

  initNativeView() {
    super.initNativeView();
    this.sync();
  }

  private sliderChanged(v: number) {
    this.moved(v);
    // Snap the knob like Ionic's `snaps`.
    if (this.snaps) (this.nativeViewProtected as UISlider).value = this.lower;
  }

  private dualChanged(a: number, b: number) {
    const range = this.max - this.min;
    this.moved(this.min + a * range, this.min + b * range);
  }

  sync() {
    const view = this.nativeViewProtected;
    if (!view) return;
    if (this.dual) {
      const s = view as DualKnobSlider;
      const range = this.max - this.min || 1;
      s.a = (this.lower - this.min) / range;
      s.b = (this.upper - this.min) / range;
      s.setNeedsLayout();
    } else {
      const s = view as UISlider;
      s.minimumValue = this.min;
      s.maximumValue = this.max;
      s.value = this.lower;
    }
  }

  refreshIonStyle() {
    const view = this.nativeViewProtected;
    if (!view) return;
    const base = resolveIonColor(this, this.ionColor).base.ios;
    if (this.dual) {
      (view as DualKnobSlider).tint = base;
      view.setNeedsLayout();
    } else (view as UISlider).minimumTrackTintColor = base;
    view.alpha = this.isEnabled ? 1 : 0.38;
  }
}
