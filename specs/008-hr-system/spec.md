# Feature Specification: HR System - Core Employee & Attendance Management

**Feature Branch**: `008-hr-system`  
**Created**: 2026-01-17  
**Status**: Draft  
**Input**: User description: "Add HR System covering all tasks that HR should process - starting with Core Employee Management (features 1-5) and Time & Attendance (features 6-9)"

---

## Executive Summary

A comprehensive HR System module for LeaveFlow that enables HR administrators to manage the complete employee lifecycle, from onboarding to offboarding, along with attendance and time tracking. This implementation focuses on the foundational HR features while maintaining a roadmap for future enhancements (Payroll, Performance, Recruitment, etc.).

---

## Clarifications

### Session 2026-01-17

- Q: Should every Employee automatically have a User account, or can employees exist without system login access? → A: Mandatory User Account - Every Employee MUST have a linked User account to exist in the system.
- Q: How should Employee IDs be generated/assigned? → A: Hybrid - System suggests next sequential ID with company prefix, but HR can override with custom ID if needed.
- Q: Should HR Admin be a separate role from Company Admin? → A: Separate Role with Overlap - HR Admin is a distinct role; Company Admin automatically has HR Admin permissions but can also assign HR Admin role to other users.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Employee Onboarding (Priority: P1)

As an HR Administrator, I can onboard new employees by collecting their personal information, employment details, and required documents, so that I can quickly integrate them into the organization.

**Why this priority**: Onboarding is the entry point for all HR activities. Without employee records, no other HR function can operate. This is the foundational feature that enables all subsequent workflows.

**Independent Test**: Can be fully tested by creating a new employee record with all mandatory fields, uploading onboarding documents, and verifying the employee appears in the system with correct data.

**Acceptance Scenarios**:

1. **Given** I am logged in as an HR Admin, **When** I navigate to "Add New Employee", **Then** I see a form with sections for Personal Info, Employment Details, and Document Upload
2. **Given** I am filling the onboarding form, **When** I submit with all required fields completed, **Then** the employee is created with status "Active" and I receive confirmation
3. **Given** I am onboarding an employee, **When** I upload required documents (ID, contracts, certificates), **Then** the documents are stored and linked to the employee record
4. **Given** an employee is successfully onboarded, **When** I view the employee list, **Then** the new employee appears with their basic information visible

---

### User Story 2 - Employee Profile Management (Priority: P1)

As an HR Administrator, I can view and update employee profiles including personal information, contact details, and emergency contacts, so that employee records remain current and accurate.

**Why this priority**: Accurate employee data is essential for all HR operations, communication, and compliance. This is a core feature that supports daily HR activities.

**Independent Test**: Can be fully tested by searching for an employee, viewing their profile, making changes, and verifying the updates are saved correctly.

**Acceptance Scenarios**:

1. **Given** I am an HR Admin viewing the employee list, **When** I click on an employee, **Then** I see their complete profile with all information sections
2. **Given** I am viewing an employee profile, **When** I click "Edit" and update any field, **Then** the changes are saved and visible immediately
3. **Given** I am editing an employee's profile, **When** I add/update emergency contact information, **Then** the emergency contacts are saved with name, relationship, and phone number
4. **Given** I am an HR Admin, **When** I search for an employee by name, ID, or department, **Then** I see matching results with quick access to their profiles

---

### User Story 3 - Employment Details Management (Priority: P1)

As an HR Administrator, I can manage employment details including job title, department, hire date, and employment type, so that organizational structure and employment terms are properly recorded.

**Why this priority**: Employment details define the employee's relationship with the company and are required for payroll, reporting, and compliance.

**Independent Test**: Can be fully tested by updating an employee's job title or department and verifying the change is reflected in their profile and any filtered views.

**Acceptance Scenarios**:

1. **Given** I am an HR Admin, **When** I create or edit an employee, **Then** I can set their job title from a predefined list or add a new title
2. **Given** I am managing employment details, **When** I assign an employee to a department, **Then** the employee appears in that department's employee list
3. **Given** an employee's employment type changes, **When** I update from "Full-time" to "Part-time" or "Contract", **Then** the change is recorded with effective date
4. **Given** I need to view employment history, **When** I access an employee's employment section, **Then** I see the history of position changes with dates

---

### User Story 4 - Organization Chart Visualization (Priority: P2)

As an HR Administrator or Manager, I can view the organizational hierarchy as a visual chart, so that I can understand reporting relationships and team structures.

**Why this priority**: Provides visibility into company structure but is not critical for core HR data management. Enhances user experience and decision-making.

**Independent Test**: Can be fully tested by navigating to the organization chart and verifying that employees are displayed in their correct hierarchical positions with proper reporting lines.

**Acceptance Scenarios**:

1. **Given** I am authenticated, **When** I navigate to "Organization Chart", **Then** I see a visual tree showing departments and employees
2. **Given** I am viewing the org chart, **When** I click on a department or employee, **Then** I see quick-view details and can navigate to the full profile
3. **Given** an employee's manager is changed, **When** I view the org chart, **Then** the employee appears under their new manager
4. **Given** the org chart is displayed, **When** I zoom or pan, **Then** the chart responds smoothly for large organizations

---

### User Story 5 - Employee Offboarding (Priority: P2)

As an HR Administrator, I can process employee offboarding including marking the separation reason, final date, and completing exit checklist items, so that departures are handled professionally and completely.

**Why this priority**: Proper offboarding is important for compliance and asset recovery but is less frequent than daily HR operations.

**Independent Test**: Can be fully tested by initiating offboarding for an employee, completing exit checklist items, and verifying the employee's status changes to "Inactive/Terminated".

**Acceptance Scenarios**:

1. **Given** I am an HR Admin, **When** I initiate offboarding for an employee, **Then** I see a form with separation type (resignation, termination, retirement, etc.) and last working day
2. **Given** I am processing offboarding, **When** I complete the exit checklist (return equipment, access revocation, etc.), **Then** each item is marked as completed with date
3. **Given** offboarding is complete, **When** I finalize the process, **Then** the employee status changes to "Inactive" and they no longer appear in active employee lists
4. **Given** an employee has been offboarded, **When** I search with "include inactive" filter, **Then** I can still access their historical records

---

### User Story 6 - Daily Attendance Tracking (Priority: P1)

As an Employee, I can check in and check out each day so that my working hours are accurately recorded for HR and payroll purposes.

**Why this priority**: Attendance is a daily operation that affects payroll, leave calculations, and compliance. Critical for time tracking.

**Independent Test**: Can be fully tested by an employee checking in, checking out, and verifying their attendance record shows the correct times and calculated hours.

**Acceptance Scenarios**:

1. **Given** I am a logged-in employee, **When** I click "Check In" from my dashboard, **Then** my check-in time is recorded with timestamp and I see confirmation
2. **Given** I have checked in, **When** I click "Check Out" at the end of my day, **Then** my check-out time is recorded and work hours are calculated
3. **Given** I forgot to check out yesterday, **When** I view my attendance, **Then** I see a flag indicating missing check-out requiring HR attention
4. **Given** I am viewing my attendance history, **When** I select a date range, **Then** I see my daily check-in/out times and total hours worked

---

### User Story 7 - Attendance Management by HR (Priority: P1)

As an HR Administrator, I can view, edit, and manage attendance records for all employees, so that I can correct errors and ensure accurate time tracking.

**Why this priority**: HR needs control over attendance data for corrections, exceptions, and reporting. Essential for payroll accuracy.

**Independent Test**: Can be fully tested by viewing employee attendance, making a correction to a missed punch, and verifying the change is reflected in reports.

**Acceptance Scenarios**:

1. **Given** I am an HR Admin, **When** I navigate to "Attendance Management", **Then** I see a list of all employees with today's attendance status
2. **Given** an employee has a missing check-out, **When** I manually add the check-out time, **Then** the attendance record is corrected and work hours are recalculated
3. **Given** I need to review attendance, **When** I filter by date range, department, or employee, **Then** I see matching attendance records
4. **Given** I am viewing attendance, **When** I export the data, **Then** I receive attendance records in a downloadable format

---

### User Story 8 - Overtime Request and Approval (Priority: P2)

As an Employee, I can submit overtime requests in advance, and as a Manager, I can approve or reject these requests, so that overtime work is properly authorized and tracked.

**Why this priority**: Overtime management is important for cost control and compliance but is secondary to basic attendance tracking.

**Independent Test**: Can be fully tested by an employee submitting an OT request, a manager approving it, and verifying the approval status is updated.

**Acceptance Scenarios**:

1. **Given** I am an employee, **When** I submit an overtime request, **Then** I specify the date, expected hours, and reason for overtime
2. **Given** I am a manager with pending OT requests, **When** I view my approval queue, **Then** I see all pending overtime requests from my team
3. **Given** I am reviewing an OT request, **When** I approve or reject, **Then** the employee is notified of the decision
4. **Given** an employee works approved overtime, **When** the day ends, **Then** the actual OT hours are tracked against the approved amount

---

### User Story 9 - Work Schedule & Shift Management (Priority: P2)

As an HR Administrator, I can define work schedules and assign employees to shifts, so that the system knows expected working hours for attendance validation.

**Why this priority**: Schedules define expected hours but the system can function with default schedules initially.

**Independent Test**: Can be fully tested by creating a shift schedule, assigning employees, and verifying attendance validation uses the assigned schedule.

**Acceptance Scenarios**:

1. **Given** I am an HR Admin, **When** I create a new work schedule, **Then** I define start time, end time, break duration, and working days
2. **Given** schedules exist, **When** I assign an employee to a schedule, **Then** the system uses that schedule for their attendance validation
3. **Given** an employee is assigned a schedule, **When** they check in late or leave early, **Then** the system flags the attendance as needing attention
4. **Given** I need to change schedules, **When** I update an employee's assigned schedule, **Then** the new schedule applies from the effective date

---

### User Story 10 - Remote/WFH Request and Tracking (Priority: P3)

As an Employee, I can request to work from home, and as a Manager, I can approve WFH requests, so that remote work is properly documented.

**Why this priority**: WFH tracking is increasingly important but is an enhancement to core attendance functionality.

**Independent Test**: Can be fully tested by an employee submitting a WFH request, manager approving, and verifying the day is marked as remote work in attendance.

**Acceptance Scenarios**:

1. **Given** I am an employee, **When** I submit a WFH request, **Then** I specify the date(s) and reason for working remotely
2. **Given** I am a manager, **When** I view WFH requests, **Then** I can approve or reject with optional comments
3. **Given** a WFH day is approved, **When** that day arrives, **Then** attendance marking reflects "Work From Home" status
4. **Given** I am HR viewing attendance, **When** I see WFH days, **Then** they are visually distinguished from office days

---

### Edge Cases

- What happens when an employee tries to check in twice in one day?
  - System should prevent duplicate check-ins and show appropriate message
- How does the system handle attendance for employees who work across midnight (night shifts)?
  - Attendance should be linked to the shift start date, with proper hour calculation
- What happens when an employee is transferred to a new department mid-month?
  - Employment history should track the change with date, attendance reports should split by department
- How does the system handle public holidays for attendance?
  - Public holidays should be configured and attendance should recognize holiday schedules
- What happens when an offboarded employee data is needed for audit?
  - All historical data should be preserved and accessible with proper filters

---

## Requirements *(mandatory)*

### Functional Requirements

#### Employee Management

- **FR-001**: System MUST allow HR Admin to create new employee records with mandatory fields: full name, employee ID (system auto-suggests next sequential ID with company prefix, HR can override), email, department, job title, hire date, and employment type
- **FR-002**: System MUST support employee statuses: Active, On Leave, Probation, Suspended, Inactive/Terminated
- **FR-003**: System MUST allow HR Admin to update any employee's personal and employment information
- **FR-004**: System MUST maintain a history of all employment changes (position, department, salary grade changes) with effective dates
- **FR-005**: System MUST support document upload and storage for employee records (ID copies, contracts, certificates)
- **FR-006**: System MUST provide employee search functionality by name, employee ID, department, and job title
- **FR-007**: System MUST display organization hierarchy as a visual chart showing reporting relationships
- **FR-008**: System MUST support employee offboarding workflow with separation details and exit checklist

#### Time & Attendance

- **FR-009**: System MUST allow employees to check in and check out with timestamp recording
- **FR-010**: System MUST calculate daily working hours based on check-in and check-out times
- **FR-011**: System MUST flag attendance anomalies: late arrivals, early departures, missing punches
- **FR-012**: System MUST allow HR Admin to view and edit attendance records for any employee
- **FR-013**: System MUST support work schedule definitions with configurable start/end times and break durations
- **FR-014**: System MUST allow HR Admin to assign employees to specific work schedules
- **FR-015**: System MUST support overtime request submission with date, hours, and reason
- **FR-016**: System MUST provide overtime approval workflow for managers
- **FR-017**: System MUST support WFH (Work From Home) request and approval workflow
- **FR-018**: System MUST track actual overtime hours worked against approved overtime

#### Reporting & Compliance

- **FR-019**: System MUST provide attendance reports filterable by date range, department, and employee
- **FR-020**: System MUST maintain audit trail for all attendance modifications
- **FR-021**: System MUST support export of attendance and employee data

### Key Entities

- **Employee**: Core entity representing a person employed by the company. Key attributes: employee ID, full name, email, phone, date of birth, hire date, employment status, employment type, and profile photo. Related to Department, JobTitle, and User account.

- **Department**: Organizational unit for grouping employees. Key attributes: name, code, parent department (for hierarchy). Related to multiple Employees.

- **JobTitle**: Position definition within the organization. Key attributes: title name, job grade/level, department association.

- **EmergencyContact**: Contact person for emergencies. Key attributes: name, relationship, phone numbers. Related to one Employee.

- **EmployeeDocument**: Files attached to employee records. Key attributes: document type (ID, contract, certificate), file reference, upload date, expiry date (if applicable). Related to one Employee.

- **EmploymentHistory**: Record of position/department changes. Key attributes: previous data, new data, change type, effective date, changed by. Related to one Employee.

- **Attendance**: Daily attendance record. Key attributes: date, check-in time, check-out time, calculated hours, status (present, late, absent, WFH), notes. Related to one Employee.

- **WorkSchedule**: Definition of working hours. Key attributes: name, start time, end time, break duration, working days (e.g., Mon-Fri). Related to multiple Employees.

- **OvertimeRequest**: Request for extra working hours. Key attributes: request date, OT date, expected hours, reason, status (pending, approved, rejected), actual hours worked. Related to Employee and Approver.

- **WFHRequest**: Request to work from home. Key attributes: request date, WFH date(s), reason, status, approver comments. Related to Employee and Approver.

### User Roles & Permissions

- **Company Admin**: Has full administrative access including all HR Admin capabilities. Can assign HR Admin role to other users within the company.

- **HR Admin**: Dedicated role for HR operations. Can manage employees, attendance, work schedules, and HR reports. Company Admin automatically inherits this role.

- **Manager**: Can approve/reject OT requests, WFH requests, and view team attendance. Cannot modify employee records.

- **Employee**: Can view own profile, check in/out, submit OT/WFH requests, and view own attendance history.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: HR Administrators can complete full employee onboarding (data entry + document upload) in under 10 minutes per employee
- **SC-002**: Employees can check in and check out with a single click, completing the action in under 3 seconds
- **SC-003**: Attendance records are accurate within 1 minute of actual check-in/check-out time
- **SC-004**: HR can generate attendance reports for any date range within 5 seconds
- **SC-005**: 95% of employees successfully use self-service attendance features without HR assistance after initial training
- **SC-006**: Organization chart loads and renders within 3 seconds for organizations up to 500 employees
- **SC-007**: Overtime and WFH requests receive manager response (approve/reject) within 24 hours of submission (system facilitates, humans decide)
- **SC-008**: Zero data loss for employee records and attendance history - all data recoverable from audit trail
- **SC-009**: Employee search returns results within 1 second for queries across 10,000+ employee records

---

## Assumptions

1. **Company Structure**: LeaveFlow already has Company and User entities; employees will be linked to existing company context for multi-tenancy
2. **Authentication**: Employees will use existing LeaveFlow authentication system
3. **Default Schedule**: A default 9-to-6, Monday-Friday schedule will be created for companies without custom schedules
4. **Time Zone**: Attendance times will be stored in UTC and displayed in company's configured timezone
5. **Document Storage**: Documents will be stored in the existing file storage mechanism used by LeaveFlow
6. **Approval Workflow**: Manager approval for OT/WFH will use similar patterns to existing leave approval workflow
7. **Mobile Access**: Initial implementation focuses on web; mobile check-in can be added as future enhancement

---

## Future Roadmap (Not in Scope)

The following features are planned for future implementation phases:

### Phase 2: Payroll & Compensation (Features 14-18)
- Salary structure management
- Payroll processing
- Payslip generation
- Tax calculation
- Benefits management

### Phase 3: Performance & Development (Features 19-22)
- Performance reviews
- Goal setting (OKRs/KPIs)
- Training management
- Career development

### Phase 4: Document & Compliance (Features 23-26)
- Enhanced document management
- Policy management
- Compliance tracking
- Extended audit trails

### Phase 5: Recruitment (Features 27-30)
- Job posting
- Applicant tracking
- Interview scheduling
- Offer management

### Phase 6: Analytics & Communication (Features 31-37)
- HR Dashboard
- Advanced reporting
- Employee self-service portal enhancements
- Announcements system
- Employee directory

---

## Integration Points

- **Existing LeaveFlow**: HR System will integrate with existing leave management for consolidated employee view
- **User Management**: Every Employee record MUST have a linked User account. Creating an employee automatically provisions a User account with appropriate role. This ensures all employees can access self-service features (attendance, OT requests, WFH requests).
- **Company/Tenant**: All HR data will be scoped to the company for multi-tenancy support
