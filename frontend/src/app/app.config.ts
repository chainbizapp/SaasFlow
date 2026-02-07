import { ApplicationConfig, provideZoneChangeDetection, APP_INITIALIZER, inject, importProvidersFrom, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import localeEn from '@angular/common/locales/en';
import localeTh from '@angular/common/locales/th';
import { registerLocaleData } from '@angular/common';

import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthService } from './core/services/auth.service';
import { TranslationService } from './core/services/translation.service';
import { catchError, of, firstValueFrom } from 'rxjs';

// Register locales for DatePipe
registerLocaleData(localeEn, 'en');
registerLocaleData(localeTh, 'th');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor, errorInterceptor])),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'en'
      })
    ),
    provideTranslateHttpLoader({
      prefix: './assets/i18n/',
      suffix: '.json'
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: () => {
        const auth = inject(AuthService);
        return () => auth.checkAuth().pipe(catchError(() => of(null)));
      },
      multi: true
    },
    {
      provide: APP_INITIALIZER,
      useFactory: () => {
        const translationService = inject(TranslationService);
        const translateService = inject(TranslateService);
        return () => {
          // Load the initial language translations
          return firstValueFrom(translateService.use(translationService.currentLang()));
        };
      },
      multi: true
    },
    { provide: LOCALE_ID, useValue: 'en' }
  ]
};
