import { Component, NO_ERRORS_SCHEMA, inject, input } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { IonNavDirective, IonicNativeModule } from 'ionative/angular';

@Component({
  selector: 'ns-nav-detail',
  template: `
    <StackLayout class="p-4">
      <Label [text]="'Detail ' + depth()" class="text-2xl font-bold"></Label>
      <Label text="Pushed into ion-nav with componentProps." textWrap="true" class="text-medium mt-2 mb-4"></Label>
      <ion-button text="push() another" fill="outline" class="mb-2" (tap)="nav.push(NavDetailComponent, { depth: depth() + 1 })"></ion-button>
      <ion-nav-link routerDirection="back"><ion-button text="ion-nav-link back" fill="outline" class="mb-2"></ion-button></ion-nav-link>
      <ion-button text="popToRoot()" fill="clear" (tap)="nav.popToRoot()"></ion-button>
    </StackLayout>
  `,
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class NavDetailComponent {
  depth = input(1);
  nav = inject(IonNavDirective);
  NavDetailComponent = NavDetailComponent;
}

@Component({
  selector: 'ns-nav-root',
  template: `
    <StackLayout class="p-4">
      <Label text="Root" class="text-2xl font-bold"></Label>
      <Label text="ion-nav is a navigation stack inside the page, apart from the router." textWrap="true" class="text-medium mt-2 mb-4"></Label>
      <ion-nav-link [component]="detail" [componentProps]="{ depth: 1 }">
        <ion-button text="ion-nav-link forward" expand="block"></ion-button>
      </ion-nav-link>
    </StackLayout>
  `,
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class NavRootComponent {
  detail = NavDetailComponent;
}

@Component({
  selector: 'ns-nav',
  template: `
    <ActionBar title="ion-nav"></ActionBar>
    <ion-nav [root]="root"></ion-nav>
  `,
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class NavComponent {
  root = NavRootComponent;
}
