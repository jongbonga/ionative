import { IonItemSlidingBase } from './item-sliding-common';
export * from './item-sliding-common';

@NativeClass()
class SlideTarget extends NSObject implements UIGestureRecognizerDelegate {
  static ObjCProtocols = [UIGestureRecognizerDelegate];
  static ObjCExposedMethods = { pan: { returns: interop.types.void, params: [UIPanGestureRecognizer] } };
  owner!: WeakRef<IonItemSliding>;

  static create(owner: IonItemSliding) {
    const t = SlideTarget.new() as SlideTarget;
    t.owner = new WeakRef(owner);
    return t;
  }

  // Only horizontal drags: vertical ones scroll the list.
  gestureRecognizerShouldBegin(g: UIPanGestureRecognizer) {
    const v = g.velocityInView(g.view);
    return !this.owner.deref()?.disabled && Math.abs(v.x) > Math.abs(v.y);
  }

  pan(g: UIPanGestureRecognizer) {
    this.owner.deref()?.pan(g);
  }
}

export class IonItemSliding extends IonItemSlidingBase {
  private target?: SlideTarget;

  initNativeView() {
    super.initNativeView();
    this.target = SlideTarget.create(this);
    const g = UIPanGestureRecognizer.alloc().initWithTargetAction(this.target, 'pan');
    g.delegate = this.target;
    (this.nativeViewProtected as UIView).addGestureRecognizer(g);
  }

  pan(g: UIPanGestureRecognizer) {
    const view = g.view;
    if (g.state === UIGestureRecognizerState.Began) this.dragStart();
    else if (g.state === UIGestureRecognizerState.Changed) this.dragMove(g.translationInView(view).x);
    else if (g.state >= UIGestureRecognizerState.Ended) this.dragEnd(g.velocityInView(view).x);
  }
}
