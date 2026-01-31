# SaasFlow Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-12

## Active Technologies
- .NET 10 (C#), Angular 18+ + Entity Framework Core, Npgsql, Angular Material/CDK (for org chart) (008-hr-system)
- PostgreSQL (existing) (008-hr-system)
- C# (.NET 10), TypeScript (Angular 18+) + Entity Framework Core, Npgsql, Angular Reactive Forms (010-hr-document-requirements)
- PostgreSQL (Data), Local File System (Templates/Documents) (010-hr-document-requirements)
- .NET 10 (C#) for Backend, Angular 18+ (TypeScript) for Frontend (011-sales-department)
- PostgreSQL (using EF Core migrations) (011-sales-department)
- .NET 10 (C#) + Angular 18 + Entity Framework Core, Npgsql, QuestPDF (PDF generation), ClosedXML (Excel export) (012-finance-accounting)
- C# (.NET 10), TypeScript (Angular 18+) + QuestPDF (Backend), Angular Standard Forms (Frontend) (014-employee-cv-pdf)
- PostgreSQL (Entity Framework Core) (014-employee-cv-pdf)
- Angular 18+ (TypeScript), C# .NET 10 (Minimal Backend impact if any) + `@ngx-translate/core` (or equivalent runtime i18n library suitable for Angular 18), `luxon` (or native `Intl` API) for date formatting. (015-dual-language-support)
- LocalStorage (Key: `user-locale`), Static Assets (`src/assets/i18n/*.json`). (015-dual-language-support)

- .NET 10 (C#) / Angular (Latest Stable) / TypeScript 5.x (003-user-auth-company)

## Project Structure

```text
src/
tests/
```

## Commands

npm test && npm run lint

## Code Style

.NET 10 (C#) / Angular (Latest Stable) / TypeScript 5.x: Follow standard conventions

## Recent Changes
- 015-dual-language-support: Added Angular 18+ (TypeScript), C# .NET 10 (Minimal Backend impact if any) + `@ngx-translate/core` (or equivalent runtime i18n library suitable for Angular 18), `luxon` (or native `Intl` API) for date formatting.
- 014-employee-cv-pdf: Added C# (.NET 10), TypeScript (Angular 18+) + QuestPDF (Backend), Angular Standard Forms (Frontend)
- 012-finance-accounting: Added .NET 10 (C#) + Angular 18 + Entity Framework Core, Npgsql, QuestPDF (PDF generation), ClosedXML (Excel export)


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
