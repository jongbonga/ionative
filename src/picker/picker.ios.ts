import { resolveIonColor } from '../common/color';
import { IonPickerColumnBase } from './picker-common';
export * from './picker-common';

@NativeClass()
class ColumnSource extends NSObject implements UIPickerViewDataSource, UIPickerViewDelegate {
  static ObjCProtocols = [UIPickerViewDataSource, UIPickerViewDelegate];
  owner?: WeakRef<IonPickerColumn>;
  numberOfComponentsInPickerView() {
    return 1;
  }
  pickerViewNumberOfRowsInComponent() {
    return this.owner?.deref()?.options.length ?? 0;
  }
  pickerViewAttributedTitleForRowForComponent(_p: UIPickerView, row: number) {
    const option = this.owner?.deref()?.options[row];
    const color = option?.disabled ? UIColor.tertiaryLabelColor : UIColor.labelColor;
    return NSAttributedString.alloc().initWithStringAttributes(option?.text ?? '', NSDictionary.dictionaryWithObjectForKey(color, NSForegroundColorAttributeName) as any);
  }
  pickerViewDidSelectRowInComponent(p: UIPickerView, row: number) {
    const column = this.owner?.deref();
    if (!column) return;
    if (column.options[row]?.disabled) p.selectRowInComponentAnimated(column.selectedIndex, 0, true);
    else column.picked(row);
  }
}

/** iOS: a one-component UIPickerView (wheel) per column. */
export class IonPickerColumn extends IonPickerColumnBase {
  private source?: ColumnSource;

  createNativeView() {
    const p = UIPickerView.new();
    this.source = ColumnSource.new() as ColumnSource;
    this.source.owner = new WeakRef(this);
    p.dataSource = this.source;
    p.delegate = this.source;
    return p;
  }

  initNativeView() {
    super.initNativeView();
    this.reload();
  }

  reload() {
    const p = this.nativeViewProtected as UIPickerView;
    if (!p) return;
    p.reloadAllComponents();
    if (this.options.length) p.selectRowInComponentAnimated(this.selectedIndex, 0, false);
  }

  refreshIonStyle() {
    if (this.nativeViewProtected) (this.nativeViewProtected as UIPickerView).tintColor = resolveIonColor(this, this.ionColor).base.ios;
  }
}
