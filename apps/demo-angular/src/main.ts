import {
  bootstrapApplication,
  provideNativeScriptHttpClient,
  provideNativeScriptRouter,
  runNativeScriptAngularApp,
} from '@nativescript/angular';
import { provideZonelessChangeDetection } from '@angular/core';
import { withInterceptorsFromDi } from '@angular/common/http';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { registerIonElements } from 'ionative/angular';
import { addIcons } from 'ionative';
import { add, calendar, checkmarkCircle, close, heart, home, informationCircle, list, mail, menu, person, settings, settingsOutline, settingsSharp, shareOutline, star, trash } from 'ionicons/icons';

registerIonElements();
// Ionicons, registered like Ionic's addIcons and drawn natively. Only these ship; addAllIcons() from
// 'ionative/icons/all' registers every icon instead.
addIcons({ add, calendar, checkmarkCircle, close, heart, home, informationCircle, list, mail, menu, person, settings, settingsOutline, settingsSharp, share: shareOutline, star, trash });

runNativeScriptAngularApp({
  appModuleBootstrap: () => {
    return bootstrapApplication(AppComponent, {
      providers: [
        provideNativeScriptHttpClient(withInterceptorsFromDi()),
        provideNativeScriptRouter(routes),
        provideZonelessChangeDetection(),
      ],
    });
  },
});
