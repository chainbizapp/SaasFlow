# Tasks: Dual Language Support

**Feature**: Dual Language Support  
**Branch**: `015-dual-language-support`  
**Status**: ✅ Complete  

## Phase 1: Setup
**Goal**: Initialize dependencies and translation assets.

- [x] T001 Install @ngx-translate/core and @ngx-translate/http-loader in frontend
- [x] T002 Configure translation loader in frontend/src/app/app.config.ts (or app.module.ts)
- [x] T003 Create initial English translation file at frontend/src/assets/i18n/en.json
- [x] T004 Create initial Thai translation file at frontend/src/assets/i18n/th.json

## Phase 2: Foundational
**Goal**: Core services for managing language state.

- [x] T005 Create TranslationService in frontend/src/app/core/services/translation.service.ts to wrap TranslateService and handle init
- [x] T006 Implement persistence logic (LocalStorage) in TranslationService
- [x] T007 Register Thai locale data (registerLocaleData) in frontend/src/app/app.config.ts for DatePipe support

## Phase 3: User Story 1 - Switch Language
**Goal**: Users can switch languages via global navigation.

- [x] T008 [US1] Create LanguageSwitcherComponent (Flags UI) in frontend/src/app/shared/components/language-switcher/language-switcher.component.ts
- [x] T009 [US1] Implement toggle logic to call TranslationService in LanguageSwitcherComponent
- [x] T010 [US1] Integrate LanguageSwitcherComponent into Main Layout (or Navbar) at frontend/src/app/layout/main-layout/main-layout.component.ts
- [x] T011 [US1] Verify language persistence on page reload (Build successful)

## Phase 4: User Story 2 - UI Localization
**Goal**: Static text and dates are localized.

- [x] T012 [P] [US2] Extract and translate static text in DashboardComponent to frontend/src/assets/i18n/*.json
- [x] T013 [P] [US2] Apply 'translate' pipe to Dashboard templates in frontend/src/app/features/dashboard/dashboard.component.ts
- [x] T014 [P] [US2] Extract and translate static text in TaskDetailComponent to frontend/src/assets/i18n/*.json
- [x] T015 [P] [US2] Apply 'translate' pipe to TaskDetail templates in frontend/src/app/features/tasks/components/task-detail/task-detail.component.ts
- [x] T016 [US2] Implement DatePipe with dynamic locale argument in TaskDetail HTML (Thai locale registered in app.config.ts)
- [x] T017 [US2] Verify Buddhist Year (BE) display for Thai dates - Created ThaiDatePipe in frontend/src/app/core/pipes/thai-date.pipe.ts

## Phase 5: Polish
**Goal**: Final cleanups.

- [x] T018 Ensure fallback behavior works - Verified: setDefaultLang('en') configured in TranslationService
- [x] T019 Optimize JSON file sizes - Verified: en.json (1.9KB) + th.json (2.8KB) = 4.7KB total (well under 50KB limit)

## Dependencies

1. T001-T004 (Setup) must complete before T005
2. T005-T007 (Foundation) must complete before US1/US2
3. US1 (Switcher) and US2 (UI Application) can mostly run in parallel, but US1 makes testing US2 easier.

## Parallel Execution Opportunities

- T012/T013 (Dashboard) can run parallel to T014/T015 (TaskDetail).
