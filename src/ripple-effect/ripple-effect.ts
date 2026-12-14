import { CSSType, Property, View, isAndroid } from '@nativescript/core';

/**
 * `<IonRippleEffect type="bounded|unbounded">` inside any view (Ionic's `ion-activatable`): touch feedback
 * on that parent. Android: the platform ripple as the parent's foreground (`unbounded` spills past it);
 * iOS: Ionic ios has no ripple, so the parent dims while pressed, like an activated Ionic ios element.
 */
@CSSType('IonRippleEffect')
export class IonRippleEffect extends View {
  declare type: 'bounded' | 'unbounded';
  private host?: View;
  private onTouch = (e: any) => {
    if (!this.host) return;
    if (isAndroid) {
      // The ripple follows the pressed state, which NativeScript's touch listener doesn't set.
      const view = this.host.nativeViewProtected as android.view.View;
      const motion = e.android as android.view.MotionEvent;
      view.getForeground()?.setHotspot(motion.getX(), motion.getY());
      view.setPressed(e.action === 'down' || e.action === 'move');
    } else this.host.opacity = e.action === 'down' || e.action === 'move' ? 0.7 : 1;
  };

  constructor() {
    super();
    this.visibility = 'collapse';
  }

  onLoaded() {
    super.onLoaded();
    this.host = this.parent as View;
    this.host?.on('touch', this.onTouch);
    this.apply();
  }

  onUnloaded() {
    this.host?.off('touch', this.onTouch);
    super.onUnloaded();
  }

  apply() {
    const view = this.host?.nativeViewProtected as android.view.View;
    if (!isAndroid || !view) return;
    const value = new android.util.TypedValue();
    const attr = this.type === 'unbounded' ? android.R.attr.selectableItemBackgroundBorderless : android.R.attr.selectableItemBackground;
    view.getContext().getTheme().resolveAttribute(attr, value, true);
    const drawable = view.getContext().getDrawable(value.resourceId);
    if (drawable) view.setForeground(drawable);
  }
}
new Property<IonRippleEffect, string>({ name: 'type', defaultValue: 'bounded', valueChanged: (t) => t.apply() }).register(IonRippleEffect as any);
