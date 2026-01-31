import { Pipe, PipeTransform, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslationService } from '../services/translation.service';

/**
 * ThaiDatePipe - Custom pipe to format dates with Thai Buddhist Year (พ.ศ.)
 * 
 * When the current locale is 'th', adds 543 years to display Buddhist Era.
 * Falls back to standard DatePipe formatting for other locales.
 * 
 * Usage: {{ date | thaiDate:'mediumDate' }}
 */
@Pipe({
    name: 'thaiDate',
    standalone: true,
    pure: false // Needs to be impure to react to language changes
})
export class ThaiDatePipe implements PipeTransform {
    private translationService = inject(TranslationService);
    private datePipe = new DatePipe('en');

    transform(value: Date | string | number | null | undefined, format: string = 'mediumDate', timezone?: string): string | null {
        if (!value) return null;

        const currentLang = this.translationService.currentLang();

        if (currentLang === 'th') {
            // Convert to Thai Buddhist Year
            const date = new Date(value);
            const thaiYear = date.getFullYear() + 543;

            // Format with Thai locale first
            const thaiDatePipe = new DatePipe('th');
            let formatted = thaiDatePipe.transform(date, format, timezone, 'th');

            if (formatted) {
                // Replace the Gregorian year with Buddhist year
                const gregorianYear = date.getFullYear().toString();
                formatted = formatted.replace(gregorianYear, thaiYear.toString());
            }

            return formatted;
        }

        // For non-Thai locales, use standard formatting
        return this.datePipe.transform(value, format, timezone, currentLang);
    }
}
