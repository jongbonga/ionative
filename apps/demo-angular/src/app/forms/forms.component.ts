import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';

@Component({
  selector: 'ns-forms',
  templateUrl: './forms.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class FormsComponent {
  wifi = signal(true);
  spinning = signal(true);
  view = signal('week');
  log = signal('Change a control');

  changed(name: string, value: unknown) {
    this.log.set(`ionChange: ${name} = ${value}`);
  }
}
