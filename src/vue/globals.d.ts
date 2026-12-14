import type { DefineComponent } from 'vue';
import type { ionElements } from '../elements';

type Pascal = Extract<keyof typeof ionElements, `Ion${string}`>;

/** Props for a template tag: the view's own properties (all optional), `color` as Ionic's string, any other attribute allowed. */
export type IonVueProps<K extends Pascal> = Partial<Omit<InstanceType<(typeof ionElements)[K]>, 'color'>> & {
  color?: string;
  [attr: string]: unknown;
};

declare module 'vue' {
  /** Typed `<IonButton>` / `<ion-button>` in templates (Volar). */
  interface GlobalComponents {
    IonButton: DefineComponent<IonVueProps<'IonButton'>>;
    IonProgressBar: DefineComponent<IonVueProps<'IonProgressBar'>>;
    IonToggle: DefineComponent<IonVueProps<'IonToggle'>>;
    IonCheckbox: DefineComponent<IonVueProps<'IonCheckbox'>>;
    IonInput: DefineComponent<IonVueProps<'IonInput'>>;
    IonItem: DefineComponent<IonVueProps<'IonItem'>>;
    IonList: DefineComponent<IonVueProps<'IonList'>>;
    IonLabel: DefineComponent<IonVueProps<'IonLabel'>>;
    IonHeader: DefineComponent<IonVueProps<'IonHeader'>>;
    IonToolbar: DefineComponent<IonVueProps<'IonToolbar'>>;
    IonTitle: DefineComponent<IonVueProps<'IonTitle'>>;
    IonContent: DefineComponent<IonVueProps<'IonContent'>>;
    IonTabs: DefineComponent<IonVueProps<'IonTabs'>>;
    IonTab: DefineComponent<IonVueProps<'IonTab'>>;
    IonTabBar: DefineComponent<IonVueProps<'IonTabBar'>>;
    IonTabButton: DefineComponent<IonVueProps<'IonTabButton'>>;
  }
}
