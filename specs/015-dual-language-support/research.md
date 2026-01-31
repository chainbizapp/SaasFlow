# Research: Dual Language Support

**Decision**: Use **ngx-translate** (or modern equivalent `transloco`) for runtime translation.
**Rationale**:
- **Requirement Fit**: The user spec demands "perceived instant" switching (<200ms) without refreshing. Angular's built-in i18n is compile-time and requires a full app reload to switch locales.
- **Dynamic Content**: We need to handle dynamic date/number formatting. This library integrates well with standard pipes or we can build a lightweight wrapper around Angular's `DatePipe`.
- **Ecosystem**: Very standard, robust, and handles JSON loading/caching out of the box.

**Decision**: Use **Standard Angular DatePipe with Locale Injection** for Dates.
**Rationale**:
- Angular's `DatePipe` supports locale arguments (e.g., `{{ date | date:'medium':'':'th' }}`).
- By dynamically setting the locale ID in the app, we can leverage standard formatting without custom libraries for Buddhist years (if supported by browser `Intl` API) or a simple custom pipe wrapper if granular control is needed.

**Alternatives Considered**:
- **Angular Native i18n**: Rejected because it requires distinct builds for each language and app reload to switch.
- **Custom Service**: Rejected because implementing loader, caching, nested key traversal, and pluralization from scratch is error-prone and reinvents the wheel.
