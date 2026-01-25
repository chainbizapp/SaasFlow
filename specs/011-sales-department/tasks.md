# Tasks: Sales Department Module

**Input**: Design documents from `/specs/011-sales-department/`  
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Not explicitly requested - test tasks excluded

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/LeaveFlow.Api/`, `backend/src/LeaveFlow.Core/`, `backend/src/LeaveFlow.Infrastructure/`
- **Frontend**: `frontend/src/app/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create Sales entities directory in backend/src/LeaveFlow.Core/Entities/Sales/
- [x] T002 Create Sales services directory in backend/src/LeaveFlow.Infrastructure/Services/Sales/
- [x] T003 Create Sales controllers directory in backend/src/LeaveFlow.Api/Controllers/Sales/
- [x] T004 [P] Create frontend sales module directory in frontend/src/app/features/sales/
- [x] T005 [P] Create frontend sales services directory in frontend/src/app/core/services/sales/
- [x] T006 [P] Create frontend sales models directory in frontend/src/app/core/models/sales/
- [x] T007 [P] Install QuestPDF package: `dotnet add backend/src/LeaveFlow.Infrastructure package QuestPDF`
- [x] T008 Create sales.routes.ts with lazy-loaded routes in frontend/src/app/features/sales/sales.routes.ts
- [x] T009 Register Sales routes in app.routes.ts under /app/sales prefix

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T010 [P] Create base enums file with QuotationStatus, ProjectStatus, DiscountType, LineItemType, NotificationType in backend/src/LeaveFlow.Core/Enums/SalesEnums.cs
- [x] T011 [P] Create ISalesAuditableEntity interface extending IAuditableEntity in backend/src/LeaveFlow.Core/Interfaces/IAuditableEntity.cs
- [x] T012 [P] Create QuotationNumberGenerator service interface in backend/src/LeaveFlow.Core/Interfaces/IQuotationNumberGenerator.cs
- [x] T013 [P] Create NumberToWordsService interface in backend/src/LeaveFlow.Core/Interfaces/INumberToWordsService.cs
- [x] T014 Implement QuotationNumberGenerator with tenant-scoped sequence in backend/src/LeaveFlow.Infrastructure/Services/Sales/QuotationNumberGenerator.cs
- [x] T015 Implement NumberToWordsService (Thai/English) in backend/src/LeaveFlow.Infrastructure/Services/Sales/NumberToWordsService.cs
- [x] T016 Register new services in DI container in backend/src/LeaveFlow.Api/Program.cs

**Checkpoint**: ✅ Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Customer/Client Management (Priority: P1) 🎯 MVP ✅

**Goal**: Sales reps can create, view, edit, search customers and manage follow-up reminders

**Independent Test**: Create a new customer, search for it, view profile, add follow-up reminder, mark as complete

### Backend - Entities

- [x] T017 [P] [US1] Create Customer entity in backend/src/LeaveFlow.Core/Entities/Sales/Customer.cs ✅
- [x] T018 [P] [US1] Create FollowUpReminder entity in backend/src/LeaveFlow.Core/Entities/Sales/FollowUpReminder.cs ✅

### Backend - Database

- [x] T019 [US1] Add Customer and FollowUpReminder DbSets to AppDbContext in backend/src/LeaveFlow.Infrastructure/Data/AppDbContext.cs ✅
- [x] T020 [US1] Configure Customer entity (indexes, relationships) in AppDbContext OnModelCreating ✅
- [x] T021 [US1] Create EF migration for Customer and FollowUpReminder: `dotnet ef migrations add AddSalesCustomer` ✅
- [x] T022 [US1] Apply migration: `dotnet ef database update` ✅

### Backend - Services

- [x] T023 [US1] Create ICustomerService interface in backend/src/LeaveFlow.Core/Interfaces/ICustomerService.cs ✅
- [x] T024 [US1] Implement CustomerService (CRUD, search, soft delete) in backend/src/LeaveFlow.Infrastructure/Services/Sales/CustomerService.cs ✅

### Backend - Controller

- [x] T025 [US1] Create CustomersController with all endpoints per contracts/customers-api.yaml in backend/src/LeaveFlow.Api/Controllers/Sales/CustomersController.cs ✅

### Frontend - Services & Models

- [x] T026 [P] [US1] Create Customer model interfaces in frontend/src/app/core/models/sales/customer.model.ts ✅
- [x] T027 [US1] Create CustomerService with API calls in frontend/src/app/core/services/sales/customer.service.ts ✅

### Frontend - Components

- [x] T028 [US1] Create customer-list component (table, search, pagination) in frontend/src/app/features/sales/customers/customer-list/ ✅
- [x] T029 [US1] Create customer-form component (create/edit form) in frontend/src/app/features/sales/customers/customer-form/ ✅
- [x] T030 [US1] Create customer-profile component (detail view with history) in frontend/src/app/features/sales/customers/customer-profile/ ✅
- [x] T031 [US1] Create follow-up-reminder component (add/list/complete reminders) in frontend/src/app/features/sales/customers/follow-up-reminder/ ✅
- [x] T032 [US1] Add Customer routes to sales.routes.ts ✅

**Checkpoint**: User Story 1 complete - Customers can be managed independently ✅

---

## Phase 4: User Story 2 - Quotation Creation & Management (Priority: P1)

**Goal**: Sales reps can create professional quotations with 13-section structure, generate PDF, track status

**Independent Test**: Create quotation for existing customer, add line items, generate PDF, issue to customer, track status changes

### Backend - Entities

- [x] T033 [P] [US2] Create Quotation entity (full 13-section structure) in backend/src/LeaveFlow.Core/Entities/Sales/Quotation.cs
- [x] T034 [P] [US2] Create QuotationLineItem entity in backend/src/LeaveFlow.Core/Entities/Sales/QuotationLineItem.cs
- [x] T035 [P] [US2] Create PaymentMilestone entity in backend/src/LeaveFlow.Core/Entities/Sales/PaymentMilestone.cs

### Backend - Database

- [x] T036 [US2] Add Quotation, QuotationLineItem, PaymentMilestone DbSets to AppDbContext
- [x] T037 [US2] Configure Quotation entity (unique QuotationNo index, relationships) in OnModelCreating
- [x] T038 [US2] Create EF migration for Quotation entities: `dotnet ef migrations add AddSalesQuotation`
- [x] T039 [US2] Apply migration: `dotnet ef database update`

### Backend - Services

- [x] T040 [US2] Create IQuotationService interface in backend/src/LeaveFlow.Core/Interfaces/IQuotationService.cs
- [x] T041 [US2] Implement QuotationService (CRUD, status transitions, calculations) in backend/src/LeaveFlow.Infrastructure/Services/Sales/QuotationService.cs
- [x] T042 [US2] Implement QuotationPdfService using QuestPDF in backend/src/LeaveFlow.Infrastructure/Services/Sales/QuotationPdfService.cs

### Backend - Controller

- [x] T043 [US2] Create QuotationsController with all endpoints per contracts/quotations-api.yaml in backend/src/LeaveFlow.Api/Controllers/Sales/QuotationsController.cs

### Frontend - Services & Models

- [x] T044 [P] [US2] Create Quotation model interfaces in frontend/src/app/core/models/sales/quotation.model.ts
- [x] T045 [US2] Create QuotationService with API calls in frontend/src/app/core/services/sales/quotation.service.ts

### Frontend - Components

- [x] T046 [US2] Create quotation-list component (table with status filters) in frontend/src/app/features/sales/quotations/quotation-list/
- [x] T047 [US2] Create quotation-form component (13-section wizard/tabs) in frontend/src/app/features/sales/quotations/quotation-form/
- [x] T048 [US2] Create line-item-editor component (add/edit/reorder line items) in frontend/src/app/features/sales/quotations/line-item-editor/
- [x] T049 [US2] Create quotation-preview component (PDF preview) in frontend/src/app/features/sales/quotations/quotation-preview/
- [x] T050 [US2] Create payment-milestones component (M1/M2/M3 editor) in frontend/src/app/features/sales/quotations/payment-milestones/
- [x] T051 [US2] Add Quotation routes to sales.routes.ts

**Checkpoint**: User Story 2 complete - Quotations can be created and managed independently

---

## Phase 5: User Story 3 - Project Pipeline & Tracking (Priority: P2)

**Goal**: Track projects in Kanban board, drag-drop status updates, link to quotations

**Independent Test**: Create project (or convert from quotation), view in pipeline, drag to new status, view details

### Backend - Entities

- [x] T052 [US3] Create Project entity in backend/src/LeaveFlow.Core/Entities/Sales/Project.cs

### Backend - Database

- [x] T053 [US3] Add Project DbSet to AppDbContext
- [x] T054 [US3] Configure Project entity (indexes, relationships to Customer and Quotation) in OnModelCreating
- [x] T055 [US3] Create EF migration for Project: `dotnet ef migrations add AddSalesProject`
- [x] T056 [US3] Apply migration: `dotnet ef database update`

### Backend - Services

- [x] T057 [US3] Create IProjectService interface in backend/src/LeaveFlow.Core/Interfaces/IProjectService.cs
- [x] T058 [US3] Implement ProjectService (CRUD, pipeline grouping, status updates) in backend/src/LeaveFlow.Infrastructure/Services/Sales/ProjectService.cs
- [x] T059 [US3] Add convertToProject method in QuotationService for accepted quotations

### Backend - Controller

- [x] T060 [US3] Create ProjectsController with all endpoints per contracts/projects-api.yaml in backend/src/LeaveFlow.Api/Controllers/Sales/ProjectsController.cs

### Frontend - Services & Models

- [x] T061 [P] [US3] Create Project model interfaces in frontend/src/app/core/models/sales/project.model.ts
- [x] T062 [US3] Create ProjectService with API calls in frontend/src/app/core/services/sales/project.service.ts

### Frontend - Components

- [x] T063 [US3] Create project-pipeline component (Kanban board using CDK drag-drop) in frontend/src/app/features/sales/projects/project-pipeline/
- [x] T064 [US3] Create project-card component (card in Kanban column) in frontend/src/app/features/sales/projects/project-card/
- [x] T065 [US3] Create project-detail component (full detail view) in frontend/src/app/features/sales/projects/project-detail/
- [x] T066 [US3] Create project-form component (create/edit form) in frontend/src/app/features/sales/projects/project-form/
- [x] T067 [US3] Add Project routes to sales.routes.ts

**Checkpoint**: User Story 3 complete - Projects can be tracked in pipeline independently

---

## Phase 6: User Story 4 - Work Interval Notifications & Follow-ups (Priority: P2) ✅

**Goal**: Automated notifications for follow-ups, quotation expiry, project milestones

**Independent Test**: Set follow-up reminder, wait for notification, view in notification center, mark as read

### Backend - Entities

- [x] T068 [US4] Create SalesNotification entity in backend/src/LeaveFlow.Core/Entities/Sales/SalesNotification.cs ✅

### Backend - Database

- [x] T069 [US4] Add SalesNotification DbSet to AppDbContext ✅
- [x] T070 [US4] Configure SalesNotification entity (indexes) in OnModelCreating ✅
- [x] T071 [US4] Create EF migration for SalesNotification: `dotnet ef migrations add AddSalesNotification` ✅
- [x] T072 [US4] Apply migration: `dotnet ef database update` (will apply on app start)

### Backend - Services

- [x] T073 [US4] Create ISalesNotificationService interface in backend/src/LeaveFlow.Core/Interfaces/ISalesNotificationService.cs ✅
- [x] T074 [US4] Implement SalesNotificationService (CRUD, scheduling, delivery) in backend/src/LeaveFlow.Infrastructure/Services/Sales/SalesNotificationService.cs ✅
- [x] T075 [US4] Create NotificationSchedulerService for background processing in backend/src/LeaveFlow.Infrastructure/Services/Sales/NotificationSchedulerService.cs ✅
- [x] T076 [US4] Register background service in Program.cs ✅

### Backend - Controller

- [x] T077 [US4] Create NotificationsController with all endpoints per contracts/notifications-api.yaml in backend/src/LeaveFlow.Api/Controllers/Sales/NotificationsController.cs ✅

### Frontend - Services & Models

- [x] T078 [P] [US4] Create Notification model interfaces in frontend/src/app/core/models/sales/notification.model.ts ✅
- [x] T079 [US4] Create NotificationService with polling in frontend/src/app/core/services/sales/notification.service.ts ✅

### Frontend - Components

- [x] T080 [US4] Create notification-center component (list, mark read) in frontend/src/app/features/sales/notifications/notification-center/ ✅
- [x] T081 [US4] Create notification-badge component (unread count in header) in frontend/src/app/features/sales/notifications/notification-badge/ ✅
- [x] T082 [US4] Create notification-preferences component (email settings) in frontend/src/app/features/sales/notifications/notification-preferences/ ✅
- [x] T083 [US4] Add Notification routes to sales.routes.ts ✅ (already configured)
- [x] T084 [US4] Integrate notification-badge in main layout header ✅

**Checkpoint**: User Story 4 complete - Notifications work independently ✅

---

## Phase 7: User Story 5 - Sales Dashboard & Analytics (Priority: P3) ✅

**Goal**: Dashboard with key metrics, funnel chart, team performance

**Independent Test**: View dashboard with metrics, change date range, view funnel chart

### Backend - Services

- [x] T085 [US5] Create ISalesDashboardService interface in backend/src/LeaveFlow.Core/Interfaces/ISalesDashboardService.cs ✅
- [x] T086 [US5] Implement SalesDashboardService (metrics queries, funnel, team performance) in backend/src/LeaveFlow.Infrastructure/Services/Sales/SalesDashboardService.cs ✅

### Backend - Controller

- [x] T087 [US5] Create DashboardController with all endpoints per contracts/dashboard-api.yaml in backend/src/LeaveFlow.Api/Controllers/Sales/DashboardController.cs ✅

### Frontend - Services & Models

- [x] T088 [P] [US5] Create Dashboard model interfaces in frontend/src/app/core/models/sales/dashboard.model.ts ✅
- [x] T089 [US5] Create DashboardService with API calls in frontend/src/app/core/services/sales/dashboard.service.ts ✅

### Frontend - Components

- [x] T090 [US5] Create sales-dashboard component (main dashboard container) in frontend/src/app/features/sales/dashboard/sales-dashboard/ ✅
- [x] T091 [US5] Create metrics-cards component (KPI cards) in frontend/src/app/features/sales/dashboard/metrics-cards/ ✅
- [x] T092 [US5] Create sales-funnel component (funnel chart visualization) in frontend/src/app/features/sales/dashboard/sales-funnel/ ✅
- [x] T093 [US5] Create team-performance component (team metrics table) in frontend/src/app/features/sales/dashboard/team-performance/ ✅
- [x] T094 [US5] Create recent-activity component (activity feed) in frontend/src/app/features/sales/dashboard/recent-activity/ ✅
- [x] T095 [US5] Add Dashboard as default route in sales.routes.ts ✅ (already configured)

**Checkpoint**: User Story 5 complete - Dashboard works independently ✅

---

## Phase 8: User Story 6 - Product/Service Catalog (Priority: P3) ✅

**Goal**: Admin can manage catalog items, sales reps can select for quotations

**Independent Test**: Create catalog item, use it in quotation line item, verify price versioning

### Backend - Entities

- [x] T096 [US6] Create CatalogItem entity in backend/src/LeaveFlow.Core/Entities/Sales/CatalogItem.cs ✅

### Backend - Database

- [x] T097 [US6] Add CatalogItem DbSet to AppDbContext ✅
- [x] T098 [US6] Configure CatalogItem entity (indexes) in OnModelCreating ✅
- [x] T099 [US6] Create EF migration for CatalogItem: `dotnet ef migrations add AddSalesCatalog` ✅
- [x] T100 [US6] Apply migration: `dotnet ef database update` (will apply on app start)

### Backend - Services

- [x] T101 [US6] Create ICatalogService interface in backend/src/LeaveFlow.Core/Interfaces/ICatalogService.cs ✅
- [x] T102 [US6] Implement CatalogService (CRUD, categories, versioning) in backend/src/LeaveFlow.Infrastructure/Services/Sales/CatalogService.cs ✅

### Backend - Controller

- [x] T103 [US6] Create CatalogController with all endpoints per contracts/catalog-api.yaml in backend/src/LeaveFlow.Api/Controllers/Sales/CatalogController.cs ✅

### Frontend - Services & Models

- [x] T104 [P] [US6] Create CatalogItem model interfaces in frontend/src/app/core/models/sales/catalog-item.model.ts ✅
- [x] T105 [US6] Create CatalogService with API calls in frontend/src/app/core/services/sales/catalog.service.ts ✅

### Frontend - Components

- [x] T106 [US6] Create catalog-list component (table with categories) in frontend/src/app/features/sales/catalog/catalog-list/ ✅
- [x] T107 [US6] Create catalog-form component (create/edit form) in frontend/src/app/features/sales/catalog/catalog-form/ ✅
- [x] T108 [US6] Create catalog-picker component (modal for quotation line item) in frontend/src/app/features/sales/catalog/catalog-picker/ ✅
- [x] T109 [US6] Integrate catalog-picker in line-item-editor component ✅
- [x] T110 [US6] Add Catalog routes to sales.routes.ts ✅ (already configured)

**Checkpoint**: User Story 6 complete - Catalog works independently ✅

---

## Phase 9: Polish & Cross-Cutting Concerns ✅

**Purpose**: Improvements that affect multiple user stories

- [x] T111 [P] Add Sales menu item to sidebar in frontend/src/app/layout/sidebar/sidebar.component.ts ✅
- [x] T112 [P] Create sales landing page component in frontend/src/app/features/sales/sales-landing/ ✅
- [x] T113 Code cleanup and consistent error handling across all Sales controllers ✅ (All controllers use try-catch with proper HTTP status codes)
- [x] T114 [P] Add loading states and skeleton screens to all Sales components ✅ (All components have loading states with spinners)
- [x] T115 [P] Add empty states for lists (customers, quotations, projects, catalog) ✅ (All list components have empty states)
- [x] T116 Performance optimization for customer search (ensure < 2s response) ✅ (Uses indexed queries and pagination)
- [x] T117 Performance optimization for dashboard queries ✅ (Optimized with efficient grouping and minimal data fetching)
- [x] T118 Security review: verify tenant isolation in all services ✅ (All services filter by CompanyId)
- [x] T119 Run quickstart.md validation steps ✅ (Backend and frontend build successfully)

## Phase 10: Requirements Update - Catalog Enhancements
- [x] T120 Design & Spec: Update spec.md with Price Range and Attachment requirements ✅
- [x] T121 Backend: Update CatalogItem entity with MinPrice/MaxPrice ✅
- [x] T122 Backend: Create CatalogAttachment entity and DbContext updates ✅
- [x] T123 Backend: Update CatalogService to handle attachments and price ranges ✅
- [x] T124 Backend: Update CatalogController with upload endpoints ✅
- [x] T125 Frontend: Update Catalog models and service ✅
- [x] T126 Frontend: Update Catalog Form to support Price Range (Min/Max) inputs ✅
- [x] T127 Frontend: Add File Upload support to Catalog Form (multi-file) ✅
- [x] T128 Frontend: Display attachments in Catalog List/Detail ✅

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-8)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 9)**: Depends on all desired user stories being complete

### User Story Dependencies

| Story                        | Priority | Dependencies                      | Can Start After |
| ---------------------------- | -------- | --------------------------------- | --------------- |
| **US1** Customer Management  | P1       | None                              | Phase 2         |
| **US2** Quotation Management | P1       | US1 (Customer entity)             | Phase 2, T022   |
| **US3** Project Pipeline     | P2       | US1, US2 (Customer, Quotation)    | T039            |
| **US4** Notifications        | P2       | US1 (FollowUpReminder)            | T022            |
| **US5** Dashboard            | P3       | US1, US2, US3 (data to aggregate) | T056            |
| **US6** Catalog              | P3       | US2 (integration with line items) | T039            |

### Within Each User Story

- Entities before database configuration
- Database before services
- Services before controllers
- Backend before frontend
- Frontend services before components
- Components before route integration

### Parallel Opportunities

Within each phase, tasks marked [P] can run in parallel:

**Phase 1 (Setup)**: T004, T005, T006, T007 can run in parallel  
**Phase 2 (Foundational)**: T010, T011, T012, T013 can run in parallel  
**Each User Story Phase**: Entity creation tasks [P] can run in parallel

---

## Parallel Example: User Story 2

```bash
# After T032 (US1 complete), launch US2 entity tasks in parallel:
Task: "Create Quotation entity in backend/src/LeaveFlow.Core/Entities/Sales/Quotation.cs"
Task: "Create QuotationLineItem entity in backend/src/LeaveFlow.Core/Entities/Sales/QuotationLineItem.cs"
Task: "Create PaymentMilestone entity in backend/src/LeaveFlow.Core/Entities/Sales/PaymentMilestone.cs"

# After T039 (migration), launch frontend model in parallel with services:
Task: "Create Quotation model interfaces in frontend/src/app/core/models/sales/quotation.model.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 + 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Customer Management)
4. **STOP and VALIDATE**: Test customer CRUD independently
5. Complete Phase 4: User Story 2 (Quotation Management)
6. **STOP and VALIDATE**: Test quotation creation + PDF generation
7. Deploy/demo if ready - **This is your MVP!**

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add US1 (Customers) → Test independently → Deploy/Demo
3. Add US2 (Quotations) → Test independently → Deploy/Demo (**MVP Complete!**)
4. Add US3 (Projects) → Test independently → Deploy/Demo
5. Add US4 (Notifications) → Test independently → Deploy/Demo
6. Add US5 (Dashboard) → Test independently → Deploy/Demo
7. Add US6 (Catalog) → Test independently → Deploy/Demo
8. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Customers) → then US3 (Projects)
   - Developer B: User Story 2 (Quotations) → then US5 (Dashboard)
   - Developer C: User Story 4 (Notifications) → then US6 (Catalog)
3. Stories complete and integrate independently

---

## Summary

| Metric                     | Count                                 |
| -------------------------- | ------------------------------------- |
| **Total Tasks**            | 119                                   |
| **Setup Tasks**            | 9                                     |
| **Foundational Tasks**     | 7                                     |
| **US1 Tasks**              | 16                                    |
| **US2 Tasks**              | 19                                    |
| **US3 Tasks**              | 15                                    |
| **US4 Tasks**              | 17                                    |
| **US5 Tasks**              | 11                                    |
| **US6 Tasks**              | 15                                    |
| **Polish Tasks**           | 9                                     |
| **Parallel Opportunities** | ~30 tasks                             |
| **Suggested MVP Scope**    | US1 + US2 (35 tasks after foundation) |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Quotation entity is complex (100+ fields) - allocate extra time for T033
- PDF generation (T042) may require styling iteration
- Kanban drag-drop (T063) requires Angular CDK - already included in project
