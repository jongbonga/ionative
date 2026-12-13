import { IonButton } from './button/button';
import { IonProgressBar } from './progress-bar/progress-bar';
import { IonToggle } from './toggle/toggle';
import { IonCheckbox } from './checkbox/checkbox';
import { IonSpinner } from './spinner/spinner';
import { IonInput, IonInputPasswordToggle, IonTextarea } from './input/input';
import { IonSearchbar } from './searchbar/searchbar';
import { IonSegment, IonSegmentButton } from './segment/segment';
import { IonItem, IonItemDivider, IonItemGroup, IonLabel, IonList, IonListHeader, IonNote } from './list/list';
import { IonContent, IonInfiniteScroll, IonInfiniteScrollContent, IonRefresher, IonRefresherContent } from './content/content';
import { IonIcon } from './icon/icon';
import { IonFab, IonFabButton, IonFabList } from './fab/fab';
import { IonBackButton, IonButtons, IonHeader, IonMenuButton, IonTitle, IonToolbar } from './toolbar/toolbar';
import { IonMenu, IonMenuToggle } from './menu/menu';
import { IonTab, IonTabBar, IonTabButton, IonTabs } from './tabs/tabs';
import { IonBadge } from './badge/badge';
import { IonChip } from './chip/chip';
import { IonSkeletonText } from './skeleton-text/skeleton-text';
import { IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle } from './card/card';
import { IonAvatar, IonThumbnail } from './avatar/avatar';
import { IonAccordion, IonAccordionGroup } from './accordion/accordion';
import { IonFooter } from './footer/footer';
import { IonBreadcrumb, IonBreadcrumbs } from './breadcrumbs/breadcrumbs';
import { IonSegmentContent, IonSegmentView } from './segment-view/segment-view';
import { IonSplitPane } from './split-pane/split-pane';
import { IonItemOption, IonItemOptions, IonItemSliding } from './item-sliding/item-sliding';
import { IonReorder, IonReorderGroup } from './reorder/reorder';
import { IonVirtualList } from './virtual-list/virtual-list';
import { IonNav, IonNavLink } from './nav/nav';
import { IonCol, IonGrid, IonRow } from './grid/grid';
import { IonText } from './text/text';
import { IonImg } from './img/img';
import { IonApp } from './app/app';
import { IonRippleEffect } from './ripple-effect/ripple-effect';
import { IonBackdrop } from './backdrop/backdrop';
import { IonRange } from './range/range';
import { IonRadio, IonRadioGroup } from './radio/radio';
import { IonSelect, IonSelectOption } from './select/select';
import { IonDatetime, IonDatetimeButton } from './datetime/datetime';
import { IonPicker, IonPickerColumn, IonPickerColumnOption } from './picker/picker';
import { IonInputOtp } from './input-otp/input-otp';

/**
 * Tag name → view class, for framework registration. Both PascalCase and Ionic's kebab-case
 * names are listed so existing Ionic templates (`<ion-button>`) work unchanged.
 *
 *   Angular: registerIonElements() from 'ionative/angular'
 *   Vue:     for (const [n, v] of Object.entries(ionElements)) registerElement(n, () => v);
 *   React:   for (const [n, v] of Object.entries(ionElements)) registerElement(n, () => v);
 *   Core XML: xmlns:ion="ionative" then <ion:IonButton />
 */
export const ionElements = {
  IonButton,
  'ion-button': IonButton,
  IonProgressBar,
  'ion-progress-bar': IonProgressBar,
  IonToggle,
  'ion-toggle': IonToggle,
  IonCheckbox,
  'ion-checkbox': IonCheckbox,
  IonSpinner,
  'ion-spinner': IonSpinner,
  IonInput,
  'ion-input': IonInput,
  IonTextarea,
  'ion-textarea': IonTextarea,
  IonSearchbar,
  'ion-searchbar': IonSearchbar,
  IonSegment,
  'ion-segment': IonSegment,
  IonSegmentButton,
  'ion-segment-button': IonSegmentButton,
  IonList,
  'ion-list': IonList,
  IonItem,
  'ion-item': IonItem,
  IonLabel,
  'ion-label': IonLabel,
  IonNote,
  'ion-note': IonNote,
  IonContent,
  'ion-content': IonContent,
  IonRefresher,
  'ion-refresher': IonRefresher,
  IonInfiniteScroll,
  'ion-infinite-scroll': IonInfiniteScroll,
  IonIcon,
  'ion-icon': IonIcon,
  IonFab,
  'ion-fab': IonFab,
  IonFabButton,
  'ion-fab-button': IonFabButton,
  IonHeader,
  'ion-header': IonHeader,
  IonToolbar,
  'ion-toolbar': IonToolbar,
  IonTitle,
  'ion-title': IonTitle,
  IonButtons,
  'ion-buttons': IonButtons,
  IonBackButton,
  'ion-back-button': IonBackButton,
  IonMenuButton,
  'ion-menu-button': IonMenuButton,
  IonMenu,
  'ion-menu': IonMenu,
  IonBadge,
  'ion-badge': IonBadge,
  IonChip,
  'ion-chip': IonChip,
  IonSkeletonText,
  'ion-skeleton-text': IonSkeletonText,
  IonCard,
  'ion-card': IonCard,
  IonCardHeader,
  'ion-card-header': IonCardHeader,
  IonCardTitle,
  'ion-card-title': IonCardTitle,
  IonCardSubtitle,
  'ion-card-subtitle': IonCardSubtitle,
  IonCardContent,
  'ion-card-content': IonCardContent,
  IonAvatar,
  'ion-avatar': IonAvatar,
  IonThumbnail,
  'ion-thumbnail': IonThumbnail,
  IonAccordion,
  'ion-accordion': IonAccordion,
  IonAccordionGroup,
  'ion-accordion-group': IonAccordionGroup,
  IonFooter,
  'ion-footer': IonFooter,
  IonBreadcrumb,
  'ion-breadcrumb': IonBreadcrumb,
  IonBreadcrumbs,
  'ion-breadcrumbs': IonBreadcrumbs,
  IonSegmentView,
  'ion-segment-view': IonSegmentView,
  IonSegmentContent,
  'ion-segment-content': IonSegmentContent,
  IonSplitPane,
  'ion-split-pane': IonSplitPane,
  IonItemSliding,
  'ion-item-sliding': IonItemSliding,
  IonItemOptions,
  'ion-item-options': IonItemOptions,
  IonItemOption,
  'ion-item-option': IonItemOption,
  IonReorder,
  'ion-reorder': IonReorder,
  IonReorderGroup,
  'ion-reorder-group': IonReorderGroup,
  IonVirtualList,
  'ion-virtual-list': IonVirtualList,
  IonNav,
  'ion-nav': IonNav,
  IonNavLink,
  'ion-nav-link': IonNavLink,
  IonListHeader,
  'ion-list-header': IonListHeader,
  IonItemDivider,
  'ion-item-divider': IonItemDivider,
  IonItemGroup,
  'ion-item-group': IonItemGroup,
  IonGrid,
  'ion-grid': IonGrid,
  IonRow,
  'ion-row': IonRow,
  IonCol,
  'ion-col': IonCol,
  IonText,
  'ion-text': IonText,
  IonImg,
  'ion-img': IonImg,
  IonApp,
  'ion-app': IonApp,
  IonFabList,
  'ion-fab-list': IonFabList,
  IonRippleEffect,
  IonBackdrop,
  'ion-backdrop': IonBackdrop,
  'ion-ripple-effect': IonRippleEffect,
  IonInputPasswordToggle,
  'ion-input-password-toggle': IonInputPasswordToggle,
  IonRefresherContent,
  'ion-refresher-content': IonRefresherContent,
  IonInfiniteScrollContent,
  'ion-infinite-scroll-content': IonInfiniteScrollContent,
  IonRange,
  'ion-range': IonRange,
  IonRadio,
  'ion-radio': IonRadio,
  IonRadioGroup,
  'ion-radio-group': IonRadioGroup,
  IonSelect,
  'ion-select': IonSelect,
  IonSelectOption,
  'ion-select-option': IonSelectOption,
  IonDatetime,
  'ion-datetime': IonDatetime,
  IonDatetimeButton,
  'ion-datetime-button': IonDatetimeButton,
  IonPicker,
  'ion-picker': IonPicker,
  IonPickerColumn,
  'ion-picker-column': IonPickerColumn,
  IonPickerColumnOption,
  'ion-picker-column-option': IonPickerColumnOption,
  IonInputOtp,
  'ion-input-otp': IonInputOtp,
  IonMenuToggle,
  'ion-menu-toggle': IonMenuToggle,
  IonTabs,
  'ion-tabs': IonTabs,
  IonTab,
  'ion-tab': IonTab,
  IonTabBar,
  'ion-tab-bar': IonTabBar,
  IonTabButton,
  'ion-tab-button': IonTabButton,
};
