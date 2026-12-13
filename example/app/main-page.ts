import { Builder, Observable, type NavigatedData, type Page, type View } from '@nativescript/core';
import { modalController } from 'ionative';

const sheetXml = `
<StackLayout xmlns:ion="ionative" class="p-6 gap-3">
  <Label text="Native sheet" class="text-xl font-bold" />
  <Label text="UISheetPresentationController on iOS, BottomSheetDialog on Android." textWrap="true" class="text-medium" />
  <ion:IonButton id="close" text="Close" expand="block" />
</StackLayout>`;

class MainViewModel extends Observable {
  progress = 0;

  constructor() {
    super();
    setInterval(() => this.set('progress', this.progress >= 1 ? 0 : +(this.progress + 0.05).toFixed(2)), 300);
  }

  openSheet = () => this.open({ breakpoints: [0, 0.5, 1], initialBreakpoint: 0.5 });
  openCard = () => this.open({});

  private async open(opts: { breakpoints?: number[]; initialBreakpoint?: number }) {
    const content = Builder.parse(sheetXml) as View;
    const modal = await modalController.create({ content, ...opts });
    content.getViewById('close')!.on('tap', () => modal.dismiss({ saved: true }, 'confirm'));
    await modal.present();
    const { data, role } = await modal.onDidDismiss();
    console.log('modal dismissed', role, data);
  }
}

export function onNavigatingTo(args: NavigatedData) {
  (args.object as Page).bindingContext = new MainViewModel();
}
