import { Injectable, inject, signal, computed, LOCALE_ID } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

const LOCALE_STORAGE_KEY = 'user_locale';
const SUPPORTED_LANGS = ['en', 'th'] as const;
type SupportedLang = typeof SUPPORTED_LANGS[number];

@Injectable({
    providedIn: 'root'
})
export class TranslationService {
    private translate = inject(TranslateService);

    // Signal for reactive language state
    currentLang = signal<SupportedLang>('en');

    constructor() {
        this.initLanguage();
    }

    /**
     * Initialize language from LocalStorage or default to 'en'
     */
    private initLanguage(): void {
        const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as SupportedLang | null;
        const lang = stored && SUPPORTED_LANGS.includes(stored) ? stored : 'en';

        this.translate.addLangs([...SUPPORTED_LANGS]);
        this.translate.setDefaultLang('en');
        this.setLanguage(lang);
    }

    /**
     * Switch language and persist to LocalStorage
     */
    setLanguage(lang: SupportedLang): void {
        if (!SUPPORTED_LANGS.includes(lang)) {
            console.warn(`Unsupported language: ${lang}. Falling back to 'en'.`);
            lang = 'en';
        }

        this.translate.use(lang);
        this.currentLang.set(lang);
        localStorage.setItem(LOCALE_STORAGE_KEY, lang);
    }

    /**
     * Toggle between English and Thai
     */
    toggleLanguage(): void {
        const next: SupportedLang = this.currentLang() === 'en' ? 'th' : 'en';
        this.setLanguage(next);
    }

    /**
     * Get instant translation (synchronous, must be loaded)
     */
    instant(key: string, params?: object): string {
        return this.translate.instant(key, params);
    }
}
