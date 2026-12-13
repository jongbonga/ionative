import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';

@Component({
  selector: 'ns-inputs',
  templateUrl: './inputs.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class InputsComponent {
  name = signal('Ada');
  email = signal('');
  log = signal('Type in a field');

  event(name: string, e: any) {
    this.log.set(`${name}: "${e.detail.value}"`);
  }

  emailError() {
    return this.email() && !this.email().includes('@') ? 'Enter a valid email' : '';
  }
}
