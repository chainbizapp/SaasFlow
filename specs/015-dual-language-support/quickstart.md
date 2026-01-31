# Quickstart: Dual Language Support Development

## Adding Translations

1.  Open `frontend/src/assets/i18n/en.json`.
2.  Add your new key under the appropriate section (create a new section if needed).
    ```json
    "MY_FEATURE": {
      "TITLE": "New Feature Title"
    }
    ```
3.  Open `frontend/src/assets/i18n/th.json` and add the matching key with Thai text.
    ```json
    "MY_FEATURE": {
      "TITLE": "ชื่อฟีเจอร์ใหม่"
    }
    ```

## Using Translations in HTML

Use the `translate` pipe:

```html
<h1>{{ 'MY_FEATURE.TITLE' | translate }}</h1>
```

## Using Translations in TypeScript

Inject the `TranslateService` and use `.get()` or `.instant()`:

```typescript
constructor(private translate: TranslateService) {}

showMessage() {
  this.translate.get('MY_FEATURE.TITLE').subscribe(res => {
     console.log(res);
  });
}
```

## Date Formatting

Use the standard date pipe. The locale is automatically handled by the app configuration.

```html
<p>{{ task.dueDate | date:'mediumDate' }}</p>
```
*Note: Ensure the locale is registered in `appl.config.ts` if using non-standard locales.*
