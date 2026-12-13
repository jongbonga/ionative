import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { IonicNativeModule } from 'ionative/angular';

@Component({
  selector: 'ns-rows',
  templateUrl: './rows.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class RowsComponent {
  log = signal('Swipe a row, or drag a handle');
  mail = signal(['Ada Lovelace', 'Alan Turing', 'Grace Hopper']);
  tasks = signal(['Buy milk', 'Walk the dog', 'Write docs', 'Ship it']);
  reorder = signal(false);
  many = Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`);

  remove(name: string) {
    this.mail.update((m) => m.filter((n) => n !== name));
    this.log.set('Deleted ' + name);
  }

  reordered(e: any) {
    const { from, to } = e.detail;
    this.tasks.set(e.detail.complete(this.tasks()));
    this.log.set(`ionItemReorder ${from} → ${to}: ${this.tasks().join(', ')}`);
  }
}
