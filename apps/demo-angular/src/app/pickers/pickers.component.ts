import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';

@Component({
  selector: 'ns-pickers',
  templateUrl: './pickers.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class PickersComponent {
  log = signal('Change a control');
  volume = signal(40);
  price = signal({ lower: 20, upper: 80 });
  plan = signal('pro');
  fruit = signal('apple');
  toppings = signal<string[]>(['cheese']);
  when = signal('2026-12-13T10:30:00');
  size = signal('m');
  crust = signal('thin');
  code = signal('');

  changed(name: string, event: any) {
    const value = event.detail?.value;
    this.log.set(`${event.eventName}: ${name} = ${typeof value === 'object' ? JSON.stringify(value) : value}`);
    console.log(this.log());
  }
}
