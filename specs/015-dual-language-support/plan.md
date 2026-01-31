# Implementation Plan: Dual Language Support

**Branch**: `015-dual-language-support` | **Date**: 2026-01-31 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/015-dual-language-support/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement client-side internationalization (i18n) to support switching between English and Thai. The solution will favor runtime performance by using static JSON assets for translations and Angular pipes/signals for instant text updates without page reloads.

## Technical Context

**Language/Version**: Angular 18+ (TypeScript), C# .NET 10 (Minimal Backend impact if any)
**Primary Dependencies**: `@ngx-translate/core` (or equivalent runtime i18n library suitable for Angular 18), `luxon` (or native `Intl` API) for date formatting.
**Storage**: LocalStorage (Key: `user-locale`), Static Assets (`src/assets/i18n/*.json`).
**Testing**: Jasmine/Karma (Frontend Unit Tests).
**Target Platform**: Responsive Web Application.
**Performance Goals**: Language switch < 200ms, Translation asset size < 50KB.
**Constraints**: Zero server-side rendering for translations (Client-side only).
**Scale/Scope**: ~50-100 initial keys, scalable to thousands.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **User-Centric Design**: Supports accessibility and native language preference (Principle I).
- [x] **Modern Tech Stack**: Uses standard Angular patterns and runtime JSON loading (Principle II).
- [x] **Clean Architecture**: Translation logic isolated in Services/Pipes; translation data isolated in assets (Principle III).
- [x] **Automation & Quality**: Type-safe translation keys (optional goal) and unit tests for pipes (Principle IV).
- [x] **Security**: No sensitive data in translation files (Principle V).

## Project Structure

### Documentation (this feature)

```text
specs/015-dual-language-support/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (N/A for this client-side feature)
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── assets/
│   │   └── i18n/
│   │       ├── en.json
│   │       └── th.json
│   ├── app/
│   │   ├── core/
│   │   │   ├── services/
│   │   │   │   └── translation.service.ts
│   │   │   └── pipes/
│   │   │       └── translate.pipe.ts (if custom)
│   │   └── shared/
│   │       └── components/
│   │           └── language-switcher/
```

**Structure Decision**: Angular Web Application structure with `assets/i18n` for data and `core/services` for logic.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                        | Why Needed                | Simpler Alternative Rejected Because             |
| -------------------------------- | ------------------------- | ------------------------------------------------ |
| New Dependency (`ngx-translate`) | Runtime switching < 200ms | Angular Native i18n requires reload/re-bootstrap |
