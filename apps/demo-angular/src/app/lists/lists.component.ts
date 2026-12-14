import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { IonicNativeModule } from 'ionative/angular';

@Component({
  selector: 'ns-lists',
  templateUrl: './lists.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class ListsComponent {
  log = signal('Tap an item');
  people = [
    { name: 'Ada Lovelace', note: 'Mathematician' },
    { name: 'Grace Hopper', note: 'Admiral' },
    { name: 'Alan Turing', note: 'Codebreaker' },
  ];
}
