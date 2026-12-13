import { IonTabBarBase } from './tabs-common';
export * from './tabs-common';
/** `<IonTabBar>`: UITabBar (iOS), Material BottomNavigationView (Android). */
export declare class IonTabBar extends IonTabBarBase {
  refreshItems(): void;
  applySelection(): void;
  refreshIonStyle(): void;
}
