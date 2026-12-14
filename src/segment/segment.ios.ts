import { IonSegmentBase } from './segment-common';
import { resolveIonColor } from '../common/color';
export * from './segment-common';

@NativeClass
class SegmentTarget extends NSObject {
  static ObjCExposedMethods = { changed: { returns: interop.types.void, params: [UISegmentedControl] } };
  owner!: WeakRef<IonSegment>;

  changed(control: UISegmentedControl) {
    this.owner.deref()?.picked(control.selectedSegmentIndex);
  }
}

/** iOS: UISegmentedControl. With a `color`, the selected segment takes it (Ionic's ios segment is white otherwise). */
export class IonSegment extends IonSegmentBase {
  private target = SegmentTarget.new() as SegmentTarget;

  createNativeView(): any {
    const control = UISegmentedControl.new();
    this.target.owner = new WeakRef(this);
    control.addTargetActionForControlEvents(this.target, 'changed', UIControlEvents.ValueChanged);
    return control;
  }

  picked(index: number) {
    this.userSelected(index);
  }

  protected buildNative(): void {
    const control = this.nativeViewProtected as UISegmentedControl;
    control.removeAllSegments();
    this.buttons.forEach((b, i) => {
      control.insertSegmentWithTitleAtIndexAnimated(b.text ?? b.value ?? '', i, false);
      control.setEnabledForSegmentAtIndex(!b.disabled, i);
    });
    control.enabled = !this.disabled;
    this.syncSelection();
    this.applyNativeStyle();
    this.requestLayout();
  }

  protected syncSelection(): void {
    (this.nativeViewProtected as UISegmentedControl).selectedSegmentIndex = this.selectedIndex;
  }

  protected applyNativeStyle(): void {
    const control = this.nativeViewProtected as UISegmentedControl;
    if (!this.ionColor) return;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    control.selectedSegmentTintColor = base.ios;
    const attrs = NSDictionary.dictionaryWithObjectForKey(contrast.ios, NSForegroundColorAttributeName);
    control.setTitleTextAttributesForState(attrs, UIControlState.Selected);
  }
}
