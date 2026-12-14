import { ChangeDetectionStrategy, Component, DestroyRef, Directive, reflectComponentType, untracked, ElementRef, Injectable, Injector, TemplateRef, afterNextRender, contentChild, effect, inject, input, output, type ComponentRef, type Type } from '@angular/core';
import { Page } from '@nativescript/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { DetachedLoader, ListViewComponent, TEMPLATED_ITEMS_COMPONENT, generateNativeScriptView, registerElement } from '@nativescript/angular';
import { ionElements } from '../elements';
import { modalController, type IonModal, type IonModalOptions, type IonModalResult } from '../modal/modal';
import { menuController } from '../menu/menu';
import { popoverController, type IonPopoverOptions } from '../popover/popover';
import type { IonOverlay, IonOverlayResult } from '../common/overlay';
import { DeclarativeOverlay as OverlayState } from '../common/declarative';
import { actionSheetController, alertController, loadingController, toastController, type ActionSheetOptions, type AlertOptions, type LoadingOptions, type ToastOptions } from '../overlay/overlay';

export interface ModalOptions extends Omit<IonModalOptions, 'content' | 'componentProps'> {
  /** A standalone component, or an `<ng-template>`. */
  component: Type<unknown> | TemplateRef<unknown>;
  /** Assigned to the component instance, like Ionic's componentProps. */
  componentProps?: Record<string, unknown>;
  injector?: Injector;
}

/**
 * Ionic's `trigger`: taps on the view with that id (in the same page) run `open`.
 * The listener is removed when the host component is destroyed.
 */
function bindTrigger(page: Page | null, id: string | undefined, destroyRef: DestroyRef, open: (event: any) => void) {
  const view = id ? page?.getViewById(id) : undefined;
  if (!view) return;
  view.on('tap', open);
  destroyRef.onDestroy(() => view.off('tap', open));
}

/** Renders a component or template into a NativeScript view, assigning `componentProps` to the instance. */
function render(component: Type<unknown> | TemplateRef<unknown>, componentProps: Record<string, unknown> | undefined, injector: Injector) {
  const view = generateNativeScriptView(component, { injector });
  if (componentProps && !(component instanceof TemplateRef)) {
    // Inputs (signal inputs included) through setInput; other props straight onto the instance.
    const ref = view.ref as ComponentRef<any>;
    const inputs = new Set(reflectComponentType(component)?.inputs.map((i) => i.templateName));
    for (const [key, value] of Object.entries(componentProps)) inputs.has(key) ? ref.setInput(key, value) : (ref.instance[key] = value);
  }
  ('changeDetectorRef' in view.ref ? view.ref.changeDetectorRef : view.ref).detectChanges();
  return view;
}

/** Ionic Angular's `ModalController`, rendering Angular content into IONative's native modals. */
@Injectable({ providedIn: 'root' })
export class ModalController {
  private injector = inject(Injector);
  private stack: IonModal[] = [];

  async create<T = any>({ component, componentProps, injector = this.injector, ...options }: ModalOptions): Promise<IonModal<T>> {
    const view = render(component, componentProps, injector);
    const modal = await modalController.create<T>({ ...options, content: view.firstNativeLikeView });
    this.stack.push(modal);
    modal.onDidDismiss().then(() => {
      this.stack.splice(this.stack.indexOf(modal), 1);
      view.ref.destroy();
    });
    return modal;
  }

  /** Dismisses the top-most modal, like Ionic's `modalCtrl.dismiss(data, role)` from inside a modal. */
  dismiss(data?: unknown, role?: string) {
    return this.stack.at(-1)?.dismiss(data, role) ?? Promise.resolve(false);
  }

  getTop() {
    return Promise.resolve(this.stack.at(-1));
  }
}

/**
 * Declarative modal, as in Ionic Angular:
 *   <ion-modal [isOpen]="open()" [breakpoints]="[0, 0.5, 1]" (didDismiss)="open.set(false)">
 *     <ng-template>...</ng-template>
 *   </ion-modal>
 */
@Component({ selector: 'ion-modal', template: '' })
export class IonModalComponent {
  readonly isOpen = input(false);
  readonly breakpoints = input<number[]>();
  readonly initialBreakpoint = input<number>();
  readonly handle = input(true);
  readonly handleBehavior = input<'cycle' | 'none'>('cycle');
  readonly canDismiss = input(true);
  readonly didPresent = output<void>();
  readonly didDismiss = output<IonModalResult>();

  private template = contentChild.required(TemplateRef);
  private controller = inject(ModalController);
  private injector = inject(Injector);
  private state = new OverlayState<IonModal, IonModalResult>({
    didPresent: () => this.didPresent.emit(),
    didDismiss: (result) => this.didDismiss.emit(result),
  });

  constructor() {
    effect(() => {
      const open = this.isOpen();
      // Only `isOpen` drives this effect: the options are read when the modal is created.
      untracked(() => (open ? this.present() : this.dismiss()));
    });
    inject(DestroyRef).onDestroy(() => this.state.destroy());
  }

  present() {
    return this.state.present(() =>
      this.controller.create({
        component: this.template(),
        injector: this.injector,
        breakpoints: this.breakpoints(),
        initialBreakpoint: this.initialBreakpoint(),
        handle: this.handle(),
      handleBehavior: this.handleBehavior(),
        canDismiss: this.canDismiss(),
      }),
    );
  }

  dismiss(data?: unknown, role?: string) {
    return this.state.dismiss(data, role);
  }
}

export interface PopoverOptions extends Omit<IonPopoverOptions, 'content' | 'componentProps'> {
  /** A standalone component, or an `<ng-template>`. */
  component: Type<unknown> | TemplateRef<unknown>;
  componentProps?: Record<string, unknown>;
  injector?: Injector;
}

/** Ionic Angular's `PopoverController`, rendering Angular content into IONative's native popovers. */
@Injectable({ providedIn: 'root' })
export class PopoverController {
  private injector = inject(Injector);
  private stack: IonOverlay[] = [];

  async create({ component, componentProps, injector = this.injector, ...options }: PopoverOptions) {
    const view = render(component, componentProps, injector);
    const popover = await popoverController.create({ ...options, content: view.firstNativeLikeView });
    this.stack.push(popover);
    popover.onDidDismiss().then(() => {
      this.stack.splice(this.stack.indexOf(popover), 1);
      view.ref.destroy();
    });
    return popover;
  }

  /** Dismisses the top-most popover, like Ionic's `popoverCtrl.dismiss(data, role)` from inside one. */
  dismiss(data?: unknown, role?: string) {
    return this.stack.at(-1)?.dismiss(data, role) ?? Promise.resolve(false);
  }
}

/**
 * Declarative popover, as in Ionic Angular:
 *   <IonButton id="more">More</IonButton>
 *   <ion-popover trigger="more"><ng-template>...</ng-template></ion-popover>
 * or `[isOpen]` + `[event]`.
 */
@Component({ selector: 'ion-popover', template: '' })
export class IonPopoverComponent {
  readonly isOpen = input(false);
  readonly trigger = input<string>();
  readonly event = input<{ object?: any }>();
  readonly side = input<IonPopoverOptions['side']>('bottom');
  readonly size = input<IonPopoverOptions['size']>('auto');
  readonly backdropDismiss = input(true);
  readonly didPresent = output<void>();
  readonly didDismiss = output<IonOverlayResult>();

  private template = contentChild.required(TemplateRef);
  private controller = inject(PopoverController);
  private injector = inject(Injector);
  private page = inject(Page, { optional: true });
  private state = new OverlayState<IonOverlay, IonOverlayResult>({
    didPresent: () => this.didPresent.emit(),
    didDismiss: (result) => this.didDismiss.emit(result),
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    effect(() => {
      const open = this.isOpen();
      untracked(() => (open ? this.present(this.event()) : this.dismiss()));
    });
    afterNextRender(() => bindTrigger(this.page, this.trigger(), destroyRef, (e) => this.present(e)));
    destroyRef.onDestroy(() => this.state.destroy());
  }

  present(event?: { object?: any }) {
    return this.state.present(() =>
      this.controller.create({
        component: this.template(),
        injector: this.injector,
        event,
        side: this.side(),
        size: this.size(),
        backdropDismiss: this.backdropDismiss(),
      }),
    );
  }

  dismiss(data?: unknown, role?: string) {
    return this.state.dismiss(data, role);
  }
}

/**
 * Shared by the declarative overlays (`<ion-alert>`, `<ion-action-sheet>`, `<ion-toast>`, `<ion-loading>`):
 * Ionic's `isOpen` / `trigger`, `didPresent` / `didDismiss` outputs and `present()` / `dismiss()`.
 */
@Directive()
abstract class DeclarativeOverlay<O> {
  readonly isOpen = input(false);
  readonly trigger = input<string>();
  readonly didPresent = output<void>();
  readonly didDismiss = output<IonOverlayResult>();
  private page = inject(Page, { optional: true });
  private state = new OverlayState<IonOverlay<O>, IonOverlayResult>({
    didPresent: () => this.didPresent.emit(),
    didDismiss: (result) => this.didDismiss.emit(result),
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    effect(() => {
      const open = this.isOpen();
      untracked(() => (open ? this.present() : this.dismiss()));
    });
    afterNextRender(() => bindTrigger(this.page, this.trigger(), destroyRef, () => this.present()));
    destroyRef.onDestroy(() => this.state.destroy());
  }

  protected abstract create(): Promise<IonOverlay<O>>;

  present() {
    return this.state.present(() => this.create());
  }

  dismiss(data?: unknown, role?: string) {
    return this.state.dismiss(data, role);
  }
}

/** `<ion-alert [isOpen] header message [buttons] [inputs] (didDismiss)>`, as in Ionic Angular. */
@Component({ selector: 'ion-alert', template: '' })
export class IonAlertComponent extends DeclarativeOverlay<AlertOptions> {
  readonly header = input<string>();
  readonly subHeader = input<string>();
  readonly message = input<string>();
  readonly buttons = input<AlertOptions['buttons']>();
  readonly inputs = input<AlertOptions['inputs']>();
  readonly backdropDismiss = input(true);

  protected create() {
    return alertController.create({ header: this.header(), subHeader: this.subHeader(), message: this.message(), buttons: this.buttons(), inputs: this.inputs(), backdropDismiss: this.backdropDismiss() });
  }
}

/** `<ion-action-sheet [isOpen] header [buttons] (didDismiss)>`. */
@Component({ selector: 'ion-action-sheet', template: '' })
export class IonActionSheetComponent extends DeclarativeOverlay<ActionSheetOptions> {
  readonly header = input<string>();
  readonly subHeader = input<string>();
  readonly buttons = input<ActionSheetOptions['buttons']>([]);
  readonly backdropDismiss = input(true);

  protected create() {
    return actionSheetController.create({ header: this.header(), subHeader: this.subHeader(), buttons: this.buttons(), backdropDismiss: this.backdropDismiss() });
  }
}

/** `<ion-toast [isOpen] message [duration] position (didDismiss)>`. */
@Component({ selector: 'ion-toast', template: '' })
export class IonToastComponent extends DeclarativeOverlay<ToastOptions> {
  readonly header = input<string>();
  readonly message = input<string>();
  readonly duration = input(0);
  readonly position = input<ToastOptions['position']>('bottom');
  readonly buttons = input<ToastOptions['buttons']>();
  readonly icon = input<string>();
  readonly color = input<string>();
  readonly swipeGesture = input<ToastOptions['swipeGesture']>();

  protected create() {
    return toastController.create({ header: this.header(), message: this.message(), duration: this.duration(), position: this.position(), buttons: this.buttons(), icon: this.icon(), color: this.color(), swipeGesture: this.swipeGesture() });
  }
}

/** `<ion-loading [isOpen] message [duration] spinner (didDismiss)>`. */
@Component({ selector: 'ion-loading', template: '' })
export class IonLoadingComponent extends DeclarativeOverlay<LoadingOptions> {
  readonly message = input<string>();
  readonly duration = input(0);
  readonly spinner = input<string | null>();
  readonly backdropDismiss = input(false);
  readonly showBackdrop = input(true);

  protected create() {
    return loadingController.create({ message: this.message(), duration: this.duration(), spinner: this.spinner(), backdropDismiss: this.backdropDismiss(), showBackdrop: this.showBackdrop() });
  }
}

/**
 * Registers every IONative element (`<ion-button>`, `<IonButton>`...). Call once in main.ts.
 * `ion-header` / `ion-toolbar` / `ion-menu` aren't drawn in place: the toolbar becomes the page's navigation bar, the menu opens over the window.
 */
export function registerIonElements() {
  const bar = /^(ion-header|ion-toolbar|ion-menu|IonHeader|IonToolbar|IonMenu)$/;
  // Views that collect some children instead of laying them out (`<ion-select-option>` in `<ion-select>`, pages in `<ion-segment-view>`).
  const collects = /^(ion-select|IonSelect|ion-segment-view|IonSegmentView)$/;
  const builder = {
    insertChild: (parent: any, child: any) => parent._addChildFromBuilder(child.nodeName, child),
    removeChild: (parent: any, child: any) => parent._removeView(child),
  };
  for (const [name, view] of Object.entries(ionElements)) registerElement(name, () => view, bar.test(name) ? { skipAddToDom: true } : collects.test(name) ? builder : undefined);
}

/** Makes `<ion-toolbar>` (inside `<ion-header>`) the page's ActionBar, like NativeScript's `<ActionBar>`. */
@Component({ selector: 'ion-toolbar, IonToolbar', template: '<ng-content></ng-content>' })
export class IonToolbarComponent {
  constructor() {
    const page = inject(Page, { optional: true });
    if (!page) return;
    page.actionBarHidden = false;
    page.actionBar = inject(ElementRef).nativeElement;
  }
}

/** Standalone imports for components using IONative's Angular API. */
/** Keeps `<ion-menu>` out of the page layout (it opens over the window) and unregisters it with its page. */
@Directive({ selector: 'ion-menu, IonMenu' })
export class IonMenuDirective {
  private el = inject(ElementRef);
  ngOnDestroy() {
    this.el.nativeElement.destroy();
  }
}

/**
 * Router-driven `<ion-tabs>`: with a `<router-outlet>` inside, a picked tab button navigates to its `tab` as a
 * child route, and the selected tab follows the route (as Ionic Angular's tabs do with `ion-router-outlet`).
 */
@Directive({ selector: 'ion-tabs, IonTabs' })
export class IonTabsDirective {
  private el = inject(ElementRef);
  private router = inject(Router, { optional: true });
  private route = inject(ActivatedRoute, { optional: true });
  private outlet = contentChild(RouterOutlet);

  constructor() {
    afterNextRender(() => {
      const outlet = this.outlet();
      if (!outlet || !this.router) return;
      const tabs = this.el.nativeElement;
      const current = () => (outlet.isActivated ? outlet.activatedRoute.routeConfig?.path : undefined);
      tabs.on('ionTabsDidChange', (e: any) => e.tab !== current() && this.router!.navigate([e.tab], { relativeTo: this.route }));
      const follow = () => {
        const tab = current();
        if (tab) tabs.select(tab);
      };
      outlet.activateEvents.subscribe(follow);
      follow();
    });
  }
}

/**
 * Ionic Angular's `IonNav`: `<ion-nav [root]="Page" [rootParams]>` with `push(Page, props)`, `pop()`, `popToRoot()`,
 * `setRoot()`, `canGoBack()` and `getLength()`. Pages pushed into it can `inject(IonNavDirective)`.
 */
@Directive({ selector: 'ion-nav, IonNav', exportAs: 'ionNav' })
export class IonNavDirective {
  root = input<Type<unknown>>();
  rootParams = input<Record<string, unknown>>();
  private el = inject(ElementRef);
  private injector = inject(Injector);
  private refs = new Map<any, ReturnType<typeof render>>();

  constructor() {
    afterNextRender(() => {
      this.el.nativeElement.on('ionNavDidChange', this.sweep);
      const root = this.root();
      if (root) this.setRoot(root, this.rootParams());
    });
  }

  private create(component: Type<unknown>, props?: Record<string, unknown>) {
    const view = render(component, props, Injector.create({ providers: [{ provide: IonNavDirective, useValue: this }], parent: this.injector }));
    const native = view.firstNativeLikeView;
    this.refs.set(native, view);
    return native;
  }

  /** Destroys the pages no longer in the stack, however they left (pop, setRoot, Android back button). */
  private sweep = () => {
    for (const [view, rendered] of this.refs) {
      if (view.parent) continue;
      rendered.ref.destroy();
      this.refs.delete(view);
    }
  };

  push(component: Type<unknown>, componentProps?: Record<string, unknown>) {
    return this.el.nativeElement.pushView(this.create(component, componentProps));
  }

  async pop() {
    await this.el.nativeElement.popView(1);
    return true;
  }

  async popToRoot() {
    await this.el.nativeElement.popView(Infinity);
    return true;
  }

  async setRoot(component: Type<unknown>, componentProps?: Record<string, unknown>) {
    await this.el.nativeElement.setRootView(this.create(component, componentProps));
    return true;
  }

  async canGoBack() {
    return this.el.nativeElement.canGoBack();
  }

  async getLength() {
    return this.el.nativeElement.getLength();
  }

  ngOnDestroy() {
    for (const rendered of this.refs.values()) rendered.ref.destroy();
  }
}

/** `<ion-nav-link [component]="Page" [componentProps] routerDirection="forward|back|root">`, as in Ionic. */
@Directive({ selector: 'ion-nav-link, IonNavLink', host: { '(navLinkTap)': 'go()' } })
export class IonNavLinkDirective {
  component = input<Type<unknown>>();
  componentProps = input<Record<string, unknown>>();
  routerDirection = input<'forward' | 'back' | 'root'>('forward');
  private nav = inject(IonNavDirective, { optional: true });

  go() {
    const component = this.component();
    const direction = this.routerDirection();
    if (direction === 'back') return this.nav?.pop();
    if (!component) return;
    return direction === 'root' ? this.nav?.setRoot(component, this.componentProps()) : this.nav?.push(component, this.componentProps());
  }
}

/** `<ion-virtual-list [items]>` with an `<ng-template let-item>`: NativeScript's ListView component on an `IonVirtualList`. */
@Component({
  selector: 'ion-virtual-list, IonVirtualList',
  template: '<DetachedContainer><ng-container #loader></ng-container></DetachedContainer>',
  imports: [DetachedLoader],
  providers: [{ provide: TEMPLATED_ITEMS_COMPONENT, useExisting: IonVirtualListComponent }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IonVirtualListComponent extends ListViewComponent {}

export const IonicNativeModule = [IonModalComponent, IonPopoverComponent, IonToolbarComponent, IonMenuDirective, IonVirtualListComponent, IonTabsDirective, IonNavDirective, IonNavLinkDirective, IonAlertComponent, IonActionSheetComponent, IonToastComponent, IonLoadingComponent] as const;

/** Ionic Angular's `MenuController`. */
@Injectable({ providedIn: 'root' })
export class MenuController {
  open = menuController.open;
  close = menuController.close;
  toggle = menuController.toggle;
  isOpen = menuController.isOpen;
  enable = menuController.enable;
  get = menuController.get;
}

/** Ionic Angular's `AlertController`. */
@Injectable({ providedIn: 'root' })
export class AlertController {
  create = (options: AlertOptions) => alertController.create(options);
}

/** Ionic Angular's `ActionSheetController`. */
@Injectable({ providedIn: 'root' })
export class ActionSheetController {
  create = (options: ActionSheetOptions) => actionSheetController.create(options);
}

/** Ionic Angular's `ToastController`. */
@Injectable({ providedIn: 'root' })
export class ToastController {
  create = (options: ToastOptions) => toastController.create(options);
}

/** Ionic Angular's `LoadingController`. */
@Injectable({ providedIn: 'root' })
export class LoadingController {
  create = (options?: LoadingOptions) => loadingController.create(options);
}
