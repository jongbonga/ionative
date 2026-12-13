import { Component, NO_ERRORS_SCHEMA, TemplateRef, inject, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { ActionSheetController, AlertController, IonicNativeModule, LoadingController, PopoverController, ToastController } from 'ionative/angular';
import type { IonOverlay } from 'ionative';

@Component({
  selector: 'ns-overlays',
  templateUrl: './overlays.component.html',
  imports: [NativeScriptCommonModule, IonicNativeModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class OverlaysComponent {
  private alertCtrl = inject(AlertController);
  private sheetCtrl = inject(ActionSheetController);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);
  private popoverCtrl = inject(PopoverController);
  log = signal('Open an overlay');

  async alert() {
    this.show(
      await this.alertCtrl.create({
        header: 'Delete draft?',
        message: 'This cannot be undone.',
        buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'Delete', role: 'destructive' }],
      }),
    );
  }

  async prompt() {
    this.show(
      await this.alertCtrl.create({
        header: 'Sign in',
        inputs: [
          { name: 'email', type: 'email', placeholder: 'Email' },
          { name: 'password', type: 'password', placeholder: 'Password' },
        ],
        buttons: [
          { text: 'Cancel', role: 'cancel' },
          // Returning false keeps the alert open, as in Ionic.
          { text: 'OK', role: 'confirm', handler: (v) => !!v.email || (this.log.set('Email is required'), false) },
        ],
      }),
    );
  }

  async radio() {
    this.show(
      await this.alertCtrl.create({
        header: 'Theme',
        message: 'Pick one',
        inputs: ['Light', 'Dark', 'System'].map((label, i) => ({ type: 'radio' as const, label, value: label.toLowerCase(), checked: i === 2 })),
        buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'OK', role: 'confirm' }],
      }),
    );
  }

  async checkbox() {
    this.show(
      await this.alertCtrl.create({
        header: 'Toppings',
        inputs: ['Cheese', 'Olives', 'Basil'].map((label, i) => ({ type: 'checkbox' as const, label, value: label.toLowerCase(), checked: i === 0 })),
        buttons: ['Done'],
      }),
    );
  }

  async actionSheet() {
    this.show(
      await this.sheetCtrl.create({
        header: 'Album',
        subHeader: '12 photos',
        buttons: [
          { text: 'Delete', role: 'destructive', icon: 'trash', data: { action: 'delete' } },
          { text: 'Share', icon: 'share', data: { action: 'share' } },
          { text: 'Favorite', icon: 'heart', data: { action: 'favorite' } },
          { text: 'Cancel', role: 'cancel' },
        ],
      }),
    );
  }

  async toast(position: 'top' | 'middle' | 'bottom', color?: string) {
    this.show(
      await this.toastCtrl.create({
        header: color ? 'Saved' : undefined,
        message: color ? 'Your changes are live.' : 'Message archived',
        icon: color ? 'checkmark-circle' : 'information-circle',
        duration: 2500,
        position,
        color,
        swipeGesture: 'vertical',
        buttons: color ? [] : [{ text: 'Undo', role: 'undo' }],
      }),
    );
  }

  async loading(backdropDismiss = false) {
    this.show(await this.loadingCtrl.create({ message: backdropDismiss ? 'Tap outside to cancel' : 'Saving…', duration: backdropDismiss ? 0 : 2000, backdropDismiss }));
  }

  async popover(event: any, menu: TemplateRef<unknown>) {
    this.show(await this.popoverCtrl.create({ component: menu, event, side: 'bottom' }));
  }

  pick(action: string) {
    this.popoverCtrl.dismiss({ action }, 'select');
  }

  private async show(overlay: IonOverlay) {
    await overlay.present();
    const { data, role } = await overlay.onDidDismiss();
    this.log.set(`role: ${role}, data: ${JSON.stringify(data)}`);
    console.log('overlay dismissed', role, JSON.stringify(data));
  }
}
