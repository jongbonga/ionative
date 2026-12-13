import { Component, NO_ERRORS_SCHEMA, OnDestroy, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { NativeScriptCommonModule, RouterExtensions } from '@nativescript/angular';
import { File, knownFolders } from '@nativescript/core';
import { IonicNativeModule, ModalController } from 'ionative/angular';
import { getLiquidGlassSupport, isLiquidGlassActive, setLiquidGlass } from 'ionative';
import { ProfileModalComponent } from './profile-modal.component';

@Component({
  selector: 'ns-home',
  templateUrl: './home.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class HomeComponent implements OnDestroy {
  private modalCtrl = inject(ModalController);
  private router = inject(RouterExtensions);
  private sheet = viewChild.required<TemplateRef<unknown>>('sheet');

  progress = signal(0);
  // App-level Liquid Glass toggle: starts on 'auto' (follow the system), the switch forces it on or off.
  glassSupport = getLiquidGlassSupport();
  glass = signal(isLiquidGlassActive());
  glassStatus = signal(this.describeGlass());
  declarativeOpen = signal(false);
  private timer = setInterval(() => this.progress.update((p) => (p >= 1 ? 0 : +(p + 0.05).toFixed(2))), 300);

  constructor() {
    // Screenshot helper: a `start-route.txt` in the app's documents folder (written by adb / simctl) opens that page on launch.
    const start = knownFolders.documents().getFile('start-route.txt');
    if (File.exists(start.path)) {
      const route = start.readTextSync().trim();
      if (route) setTimeout(() => this.router.navigate(['/' + route], { animated: false, clearHistory: route === 'navigation' }));
    }
  }

  openSheet = () => this.open({ breakpoints: [0, 0.5, 1], initialBreakpoint: 0.5 });
  openCard = () => this.open({});

  async openComponent() {
    const modal = await this.modalCtrl.create({ component: ProfileModalComponent, componentProps: { name: 'Ada' }, breakpoints: [0, 0.5], initialBreakpoint: 0.5 });
    await modal.present();
    const { data, role } = await modal.onDidDismiss();
    console.log('component modal dismissed', role, JSON.stringify(data));
  }

  setGlass(on: boolean) {
    setLiquidGlass(on);
    this.glass.set(isLiquidGlassActive());
    this.glassStatus.set(this.describeGlass());
  }

  private describeGlass() {
    const s = getLiquidGlassSupport();
    if (!s.supported) return s.osVersion ? `iOS ${s.osVersion}: Liquid Glass needs iOS 26.` : 'Liquid Glass is iOS only.';
    const system = s.compatibilityMode ? 'system bars use the classic design (UIDesignRequiresCompatibility)' : 'system bars use Liquid Glass';
    return `iOS ${s.osVersion}, built with SDK ${s.sdkVersion || '?'}: ${system}${s.reduceTransparency ? ', Reduce Transparency is on' : ''}.`;
  }

  log(label: string, result: { role?: string; data?: unknown }) {
    console.log(label, result.role, JSON.stringify(result.data));
  }

  go(page: string) {
    this.router.navigate([page]);
  }

  close() {
    this.modalCtrl.dismiss({ saved: true }, 'confirm');
  }

  private async open(opts: { breakpoints?: number[]; initialBreakpoint?: number }) {
    const modal = await this.modalCtrl.create({ component: this.sheet(), ...opts });
    await modal.present();
    const { data, role } = await modal.onDidDismiss();
    console.log('modal dismissed', role, JSON.stringify(data));
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
