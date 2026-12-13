import { Component, NO_ERRORS_SCHEMA, inject, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { IonicNativeModule, MenuController } from 'ionative/angular';

@Component({
  selector: 'ns-split',
  templateUrl: './split.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class SplitComponent {
  page = signal('Inbox');
  visible = signal(false);
  private menu = inject(MenuController);
  open = () => this.menu.open();
}
