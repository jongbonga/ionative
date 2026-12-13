import { Component, NO_ERRORS_SCHEMA, inject, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { liquidGlass } from 'ionative';
import { IonicNativeModule, ToastController } from 'ionative/angular';

@Component({
  selector: 'ns-content',
  templateUrl: './content.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class ContentComponent {
  private toasts = inject(ToastController);
  items = signal(Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`));
  refreshed = signal(0);
  color = signal('');
  // Liquid Glass (iOS 26+): the switch turns it off and on for the FAB and the toast on this page.
  glassSupported = liquidGlass.supported;
  glassStatus = liquidGlass.supported ? 'supported' : `not supported: ${liquidGlass.info.reason}`;
  glass = signal(liquidGlass.enabled);

  setGlass(on: boolean) {
    liquidGlass.set(on);
    this.glass.set(liquidGlass.enabled);
  }

  nextColor() {
    const colors = ['', 'primary', 'dark'];
    this.color.update((c) => colors[(colors.indexOf(c) + 1) % colors.length]);
  }

  refresh(event: any) {
    setTimeout(() => {
      this.refreshed.update((n) => n + 1);
      this.items.update((items) => [`New item ${this.refreshed()}`, ...items]);
      event.target.complete();
    }, 1200);
  }

  more(event: any) {
    setTimeout(() => {
      this.items.update((items) => [...items, ...Array.from({ length: 10 }, (_, i) => `Item ${items.length + i + 1}`)]);
      event.target.complete();
    }, 800);
  }

  async add() {
    this.items.update((items) => [`Added ${items.length + 1}`, ...items]);
    const toast = await this.toasts.create({ message: 'Item added', duration: 1500 });
    await toast.present();
  }
}
