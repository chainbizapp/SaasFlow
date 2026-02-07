# Feature Specification: Leave Reports

**Feature Branch**: `006-leave-reports`  
**Created**: 2026-01-13  
**Status**: Draft  
**Input**: User description: "add feature to generate report to excel file for company admin , admin can select month or year"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin Generates Monthly Leave Report (Priority: P1)

As a Company Admin, I want to download an Excel report of all leave requests for a specific month and year so that I can process payroll and track attendance.

**Why this priority**: Core functionality requested by the user.

**Independent Test**: Can be tested by logging in as Admin, selecting a month/year, downloading the file, and verifying its contents.

**Acceptance Scenarios**:

1. **Given** I am logged in as a Company Admin, **When** I navigate to the Dashboard and find the "Reports" section, **Then** I see options to select Month and Year.
2. **Given** I have selected Report Month "January" and Year "2026", **When** I click "Download Report", **Then** the browser downloads an `.xlsx` file named `LeaveReport_2026_01.xlsx`.
3. **Given** I have downloaded the report, **When** I open it, **Then** it contains a list of leave requests with columns: Employee Name, Leave Type, Start Date, End Date, Days, Status.
4. **Given** I am logged in as a regular Employee, **When** I look for the "Reports" section, **Then** it is NOT visible or accessible.

---

### Edge Cases

- **No Data**: What happens if there are no leave requests for the selected period?  
  *Expectation*: Download an empty report (headers only) or show a notification "No records found".
- **Invalid Date**: What happens if the user tries to tamper with the API to request an invalid month (e.g., 13)?  
  *Expectation*: API returns 400 Bad Request.
- **Unauthorized Access**: What happens if an Employee calls the API directly?  
  *Expectation*: API returns 403 Forbidden.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow Company Admins to select a Month (1-12) and Year (Current Year +/- 5 years).
- **FR-002**: System MUST generate an Excel file (`.xlsx`) containing leave requests for the selected period.
- **FR-003**: The report MUST include the following columns for each leave request: Employee Name, Leave Type, Start Date, End Date, Duration (Days), Status (Approved, Pending, Rejected).
- **FR-004**: The report generation MUST be restricted to users with the "Admin" role for their company.
- **FR-005**: The specific leave records included MUST be filtered by the Admin's Company ID.
- **FR-006**: System MUST handle cases where the selected period has no data by generating an empty report with headers or notifying the user.

### Key Entities *(include if feature involves data)*

- **LeaveRequest**: Source of data (Date, Status, Type).
- **User**: Source of Employee Name.
- **LeaveType**: Source of Leave Type Name.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Company Admin can download a valid Excel file for a selected month within 5 seconds of clicking "Download".
- **SC-002**: The downloaded Excel file contains 100% of the leave records that fall within the selected month for that company.
- **SC-003**: Regular employees physically cannot access the report generation feature via UI or API (0% security breach).
