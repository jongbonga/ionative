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

  menuEnabled = signal(true);
  barColor = signal('');
  badge = signal(3);
  menuType = signal<'overlay' | 'push' | 'reveal'>('overlay');

  openMenu(menu?: string) {
    this.menu.open(menu);
  }

  async toggleMenuEnabled() {
    this.menuEnabled.update((e) => !e);
    await this.menu.enable(this.menuEnabled(), 'start');
    this.log('enable ' + this.menuEnabled());
  }

  cycleBarColor() {
    const colors = ['', 'primary', 'dark'];
    this.barColor.set(colors[(colors.indexOf(this.barColor()) + 1) % colors.length]);
  }
}
