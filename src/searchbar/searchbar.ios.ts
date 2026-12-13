import { textProperty } from '@nativescript/core/ui/search-bar';
import { IonSearchbarBase } from './searchbar-common';
import { resolveIonColor } from '../common/color';
export * from './searchbar-common';

@NativeClass
class IonSearchBarDelegate extends NSObject implements UISearchBarDelegate {
  static ObjCProtocols = [UISearchBarDelegate];
  owner!: WeakRef<IonSearchbar>;

  static with(owner: IonSearchbar) {
    const delegate = IonSearchBarDelegate.new() as IonSearchBarDelegate;
    delegate.owner = new WeakRef(owner);
    return delegate;
  }

  searchBarTextDidChange(_: UISearchBar, text: string) {
    const owner = this.owner.deref();
    if (!owner) return;
    textProperty.nativeValueChange(owner, text);
    if (text === '') owner.fire('ionClear');
  }

  searchBarTextDidBeginEditing(bar: UISearchBar) {
    if (this.owner.deref()?.showCancelButton === 'focus') bar.setShowsCancelButtonAnimated(true, true);
  }

  searchBarTextDidEndEditing(bar: UISearchBar) {
    if (this.owner.deref()?.showCancelButton === 'focus') bar.setShowsCancelButtonAnimated(false, true);
  }

  searchBarSearchButtonClicked(bar: UISearchBar) {
    bar.resignFirstResponder();
    this.owner.deref()?.fire('ionChange');
  }

  searchBarCancelButtonClicked(bar: UISearchBar) {
    const owner = this.owner.deref();
    bar.resignFirstResponder();
    if (owner) owner.text = '';
    owner?.fire('ionCancel');
  }
}

/** iOS: UISearchBar in its minimal style, like Ionic's ios searchbar. */
export class IonSearchbar extends IonSearchbarBase {
  private ionDelegate?: IonSearchBarDelegate;

  initNativeView(): void {
    super.initNativeView();
    // Our own delegate tells cancel, clear and focus apart (NativeScript reports cancel as "clear").
    this.ionDelegate = IonSearchBarDelegate.with(this);
    (this.nativeViewProtected as UISearchBar).delegate = this.ionDelegate;
  }

  disposeNativeView(): void {
    this.ionDelegate = undefined;
    super.disposeNativeView();
  }

  fire(eventName: string) {
    this.emit(eventName);
  }

  protected applyNativeStyle(): void {
    const bar = this.nativeViewProtected as UISearchBar;
    bar.searchBarStyle = UISearchBarStyle.Minimal;
    bar.autocorrectionType = this.autocorrect ? UITextAutocorrectionType.Yes : UITextAutocorrectionType.No;
    bar.tintColor = resolveIonColor(this, this.ionColor).base.ios;
    if (this.showCancelButton !== 'focus' || !bar.isFirstResponder) bar.showsCancelButton = this.showCancelButton === 'always';
  }
}
