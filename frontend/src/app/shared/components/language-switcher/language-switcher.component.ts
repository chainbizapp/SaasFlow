import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
    selector: 'app-language-switcher',
    standalone: true,
    imports: [CommonModule],
    template: `
    <button
      (click)="toggleLang()"
      class="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      [attr.aria-label]="'Switch language to ' + (currentLang() === 'en' ? 'Thai' : 'English')"
    >
      <span class="text-xl">{{ currentLang() === 'en' ? '🇬🇧' : '🇹🇭' }}</span>
    </button>
  `,
    styles: [`
    button {
      cursor: pointer;
      background: transparent;
      border: none;
      font-size: 1.25rem;
    }
    button:hover {
      opacity: 0.8;
    }
  `]
})
export class LanguageSwitcherComponent {
    private translationService = inject(TranslationService);

    currentLang = this.translationService.currentLang;

    toggleLang(): void {
        this.translationService.toggleLanguage();
    }
}
