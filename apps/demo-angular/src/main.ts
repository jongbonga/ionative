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
import { add, calendar, heart, home, list, mail, menu, person, settings, settingsOutline, shareOutline, trash } from 'ionicons/icons';

registerIonElements();
// Ionicons, registered like Ionic's addIcons and drawn natively.
addIcons({ add, calendar, heart, home, list, mail, menu, person, settings, settingsOutline, share: shareOutline, trash });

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
