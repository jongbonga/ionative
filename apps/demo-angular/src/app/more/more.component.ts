import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { IonicNativeModule } from 'ionative/angular';

@Component({
  selector: 'ns-more',
  templateUrl: './more.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class MoreComponent {
  log = signal('Pull to refresh, or scroll to the end');
  alert = signal(false);
  sheet = signal(false);
  toast = signal(false);
  loading = signal(false);
  backdrop = signal(false);
  rows = signal([1, 2, 3]);
  buttons = [{ text: 'Cancel', role: 'cancel' }, { text: 'OK', role: 'confirm' }];
  actions = [{ text: 'Delete', role: 'destructive' }, { text: 'Share' }, { text: 'Cancel', role: 'cancel' }];

  refresh(e: any) {
    setTimeout(() => {
      this.log.set('Refreshed');
      e.target.complete();
    }, 1500);
  }

  more(e: any) {
    setTimeout(() => {
      this.rows.update((r) => [...r, r.length + 1, r.length + 2]);
      e.target.complete();
    }, 1500);
  }
}
