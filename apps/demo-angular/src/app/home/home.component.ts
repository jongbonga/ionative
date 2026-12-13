import { Component, Injector, NO_ERRORS_SCHEMA, OnDestroy, TemplateRef, ViewContainerRef, inject, signal, viewChild } from '@angular/core';
import { NativeScriptCommonModule, generateNativeScriptView } from '@nativescript/angular';
import { modalController, type IonModal } from 'ionative';

@Component({
  selector: 'ns-home',
  templateUrl: './home.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class HomeComponent implements OnDestroy {
  private injector = inject(Injector);
  private vcr = inject(ViewContainerRef);
  private sheet = viewChild.required<TemplateRef<unknown>>('sheet');
  private modal?: IonModal;

  progress = signal(0);
  private timer = setInterval(() => this.progress.update((p) => (p >= 1 ? 0 : +(p + 0.05).toFixed(2))), 300);

  openSheet = () => this.open({ breakpoints: [0, 0.5, 1], initialBreakpoint: 0.5 });
  openCard = () => this.open({});

  close() {
    this.modal?.dismiss({ saved: true }, 'confirm');
  }

  private async open(opts: { breakpoints?: number[]; initialBreakpoint?: number }) {
    const view = generateNativeScriptView(this.sheet(), { viewContainerRef: this.vcr, injector: this.injector });
    this.modal = await modalController.create({ content: view.firstNativeLikeView, ...opts });
    await this.modal.present();
    const { data, role } = await this.modal.onDidDismiss();
    view.ref.destroy();
    console.log('modal dismissed', role, data);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
