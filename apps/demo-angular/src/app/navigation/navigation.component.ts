import { Component, NO_ERRORS_SCHEMA, inject, signal } from '@angular/core';
import { NativeScriptCommonModule, RouterExtensions } from '@nativescript/angular';
import { IonicNativeModule, MenuController } from 'ionative/angular';

@Component({
  selector: 'ns-navigation',
  templateUrl: './navigation.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class NavigationComponent {
  private menu = inject(MenuController);
  private router = inject(RouterExtensions);
  pages = [
    { title: 'Inbox', icon: 'mail' },
    { title: 'Calendar', icon: 'calendar' },
    { title: 'Settings', icon: 'settings' },
  ];
  title = signal('Inbox');
  events = signal<string[]>([]);

  log(name: string) {
    console.log(name);
    this.events.update((e) => [...e.slice(-3), name]);
  }

  select(title: string) {
    this.log('select ' + title);
    this.title.set(title);
  }

  openLists() {
    this.router.navigate(['/lists']);
  }

  openMenu() {
    this.menu.open();
  }
}
