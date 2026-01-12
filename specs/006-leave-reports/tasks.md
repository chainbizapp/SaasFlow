# Implementation Tasks: Leave Reports

**Feature**: 006-leave-reports
**Source**: /specs/006-leave-reports/plan.md

## Dependencies

- **Phase 3 (US1)** depends on **Phase 1 (Setup)**.

## Phase 1: Setup

*Goal: Initialize project for Excel generation.*

- [x] T001 Install ClosedXML package in `backend/src/LeaveFlow.Api/LeaveFlow.Api.csproj`
- [x] T002 Create directory `backend/src/LeaveFlow.Infrastructure/Reporting`
- [x] T003 Create directory `frontend/src/app/features/dashboard/components/reports-widget`

## Phase 2: Foundational

*Goal: Core service definitions.*

- [x] T004 [P] Define `IReportService` interface in `backend/src/LeaveFlow.Infrastructure/Reporting/IReportService.cs`
- [x] T005 [P] Implement `ExcelReportService` in `backend/src/LeaveFlow.Infrastructure/Reporting/ExcelReportService.cs`
- [x] T006 Register Report Service in `backend/src/LeaveFlow.Api/Program.cs`

## Phase 3: User Story 1 - Admin Generates Monthly Leave Report

*Goal: Admin can select month/year and download Excel report.*
*Independent Test: Login as Admin -> Dashboard -> Select Date -> Download file -> Open Excel.*

### Backend
- [x] T007 [P] [US1] Create `ReportsController` in `backend/src/LeaveFlow.Api/Controllers/ReportsController.cs`

### Frontend
- [x] T008 [P] [US1] Create `ReportsService` in `frontend/src/app/core/services/reports.service.ts`
- [x] T009 [P] [US1] Create `ReportsWidgetComponent` (TS) in `frontend/src/app/features/dashboard/components/reports-widget/reports-widget.component.ts`
- [x] T010 [P] [US1] Create `ReportsWidgetComponent` (Template) in `frontend/src/app/features/dashboard/components/reports-widget/reports-widget.component.html`
- [x] T011 [US1] Add `ReportsWidgetComponent` to `frontend/src/app/features/dashboard/dashboard.component.ts` and template

## Phase 4: Polish

*Goal: Ensure security and error handling.*

- [ ] T012 Verify Admin-only access on backend endpoint
- [ ] T013 Verify empty state handling (no data for month)
