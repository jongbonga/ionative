import { Component, NO_ERRORS_SCHEMA, inject, signal } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { NativeScriptCommonModule } from '@nativescript/angular';

@Component({
  selector: 'ns-display',
  templateUrl: './display.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class DisplayComponent {
  log = signal('Tap a chip');
  loading = signal(true);
  accordion = signal<string | undefined>('First');
  tab = signal('first');
  router = inject(RouterExtensions);
}
