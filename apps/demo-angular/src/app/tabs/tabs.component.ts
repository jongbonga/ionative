import { Component, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { IonicNativeModule } from 'ionative/angular';

/** Router-driven tabs with a top tab bar: each tab button's `tab` is a child route. */
@Component({
  selector: 'ns-tabs',
  template: `
    <ActionBar title="Router tabs"></ActionBar>
    <ion-tabs (ionTabsDidChange)="tab = $any($event).tab">
      <ion-tab-bar slot="top">
        <ion-tab-button tab="feed"><ion-icon name="home"></ion-icon><ion-label>Feed</ion-label></ion-tab-button>
        <ion-tab-button tab="saved"><ion-icon name="star"></ion-icon><ion-label>Saved</ion-label><ion-badge>2</ion-badge></ion-tab-button>
      </ion-tab-bar>
      <router-outlet></router-outlet>
    </ion-tabs>
  `,
  imports: [NativeScriptCommonModule, IonicNativeModule, RouterOutlet],
  schemas: [NO_ERRORS_SCHEMA],
})
export class TabsComponent {
  tab = '';
}

@Component({
  selector: 'ns-tab-page',
  template: `
    <StackLayout class="p-4">
      <Label [text]="title" class="text-2xl font-bold"></Label>
      <Label text="A child route rendered in the tabs' router-outlet." textWrap="true" class="text-medium mt-2"></Label>
    </StackLayout>
  `,
  schemas: [NO_ERRORS_SCHEMA],
})
export class TabPageComponent {
  title = inject(ActivatedRoute).snapshot.data['title'];
}
