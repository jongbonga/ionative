import { Component, NO_ERRORS_SCHEMA, computed, signal } from '@angular/core';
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
  query = signal('');
  matches = computed(() => {
    const fruit = ['Apple', 'Banana', 'Cherry', 'Grape', 'Mango', 'Orange', 'Peach', 'Pear'];
    return fruit.filter((f) => f.toLowerCase().includes(this.query().toLowerCase())).join(', ') || 'No match';
  });

  event(name: string, e: any) {
    this.log.set(`${name}: "${e.detail.value}"`);
    console.log(this.log());
  }

  emailError() {
    return this.email() && !this.email().includes('@') ? 'Enter a valid email' : '';
  }
}
