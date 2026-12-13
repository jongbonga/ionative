import { Component, NO_ERRORS_SCHEMA, inject } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { ModalController } from 'ionative/angular';

/** Opened with ModalController.create({ component, componentProps }). */
@Component({
  selector: 'ns-profile-modal',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout class="p-6 stack">
      <Label [text]="'Hello, ' + name" class="text-xl font-bold"></Label>
      <Label text="A component modal; name came from componentProps." textWrap="true"></Label>
      <ion-button text="Save" expand="block" (tap)="modalCtrl.dismiss({ name }, 'confirm')"></ion-button>
      <ion-button text="Cancel" expand="block" fill="outline" (tap)="modalCtrl.dismiss(null, 'cancel')"></ion-button>
    </StackLayout>
  `,
})
export class ProfileModalComponent {
  modalCtrl = inject(ModalController);
  name = '';
}
