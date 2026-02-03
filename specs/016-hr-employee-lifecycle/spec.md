# Feature Specification: HR Employee Master & Lifecycle Management

**Feature Branch**: `016-hr-employee-lifecycle`  
**Created**: 2026-02-02  
**Status**: Draft  
**Input**: Enhance HR department for complete Employee Master & Lifecycle Management suitable for Thai labor context, multi-tenant SaaS usage, and future expansion.

## Clarifications

### Session 2026-02-02
- Q: Do HR Administrators edit employee data directly, or must changes go through a "Request & Approval" workflow? → A: **Direct Edit** (HR updates directly; "Approver" field simply records the HR user who performed the action).
- Q: Must the system support tenant-defined **Custom Roles** immediately, or are **Fixed System Roles** sufficient for this phase? → A: **Fixed System Roles** (Shared set of roles: Admin, HR Manager, HR Staff, Manager, Employee).
- Q: What scope of **Custom Fields** is required? → A: **Rich Types** (Dropdowns, Files, References to other entities).

## Context

The existing HR system supports only basic employee data and limited payroll-related information. This enhancement aims to redesign the Employee Master Data and implement full lifecycle management so that one employee record fully represents the employee throughout their lifecycle, including historical data, compliance, and access control.

### Scope

**In Scope:**
- Employee Master Data redesign across 13 data domains
- Employee lifecycle support (onboard → active → change → offboard)
- Historical data handling (effective-date based)
- Role-based access and auditability
- Multi-tenant readiness

**Out of Scope:**
- UI/UX design (addressed in implementation phase)
- Detailed database schema (ERD comes later)
- Integration with external government systems (e.g., Social Security, Revenue Department)
- Implementation details (encryption, APIs, frameworks)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Employee Master Data Management (Priority: P1)

HR administrators need to create, view, and maintain comprehensive employee records that capture identity, legal, employment, and organizational information in a single unified profile.

**Why this priority**: Without complete employee records, no other HR processes can function. This is the foundation for all downstream features including payroll, leave, and compliance.

**Independent Test**: Can be fully tested by creating a new employee with all required fields across data domains, then retrieving and updating that employee record to verify data integrity.

**Acceptance Scenarios**:

1. **Given** an HR admin is authenticated, **When** they create a new employee with identity, contact, employment, and organizational data, **Then** the system creates the employee record with all fields properly stored and returns a unique employee identifier.

2. **Given** an existing employee record, **When** an HR admin views the employee profile, **Then** the system displays all data domains (identity, contact, employment, organization, documents, assets) in a consolidated view.

3. **Given** an employee with Thai nationality, **When** their record is created, **Then** the system accepts Thai name, citizen ID (13 digits), and validates the format according to Thai standards.

4. **Given** a non-Thai employee, **When** their record is created, **Then** the system accepts passport number with expiry date and nationality field.

---

### User Story 2 - Employee Lifecycle State Transitions (Priority: P1)

HR administrators need to manage employee status through their complete lifecycle from onboarding through offboarding, with all transitions being auditable and reversible where appropriate.

**Why this priority**: Lifecycle management is core to HR operations. Employees transition through states that affect their access, benefits, and compliance status.

**Independent Test**: Can be fully tested by transitioning an employee through Probation → Active → Suspended → Active → Resigned states and verifying each transition is recorded with proper audit trails.

**Acceptance Scenarios**:

1. **Given** a newly hired employee, **When** HR completes the onboarding process, **Then** the employee status transitions from "Onboarding" to "Probation" with effective date recorded.

2. **Given** an employee in "Probation" status, **When** the probation period ends successfully, **Then** HR can transition them to "Active" status with probation completion date recorded.

3. **Given** an "Active" employee, **When** HR initiates offboarding, **Then** the employee transitions to "Resigned/Terminated" status with termination reason, last working day, and effective date captured.

4. **Given** any status transition, **When** it occurs, **Then** the system records who initiated the change, when, previous status, new status, and reason.

---

### User Story 3 - Historical Change Tracking (Priority: P1)

HR administrators and auditors need to view the complete history of any employee data changes, understanding what changed, when, by whom, and why.

**Why this priority**: Historical tracking is essential for compliance, dispute resolution, and audit requirements. Without it, the system cannot meet regulatory standards.

**Independent Test**: Can be fully tested by making multiple changes to an employee's position, salary metadata, and department, then querying the history at specific dates to verify point-in-time accuracy.

**Acceptance Scenarios**:

1. **Given** an employee's position is changed, **When** HR updates the job title, **Then** the system records previous value, new value, effective date, reason, and approver.

2. **Given** an employee with change history, **When** an auditor queries "What was this employee's department on 2025-06-15?", **Then** the system returns the accurate department assignment as of that date.

3. **Given** a multi-year employee, **When** HR generates a timeline report, **Then** all position changes, department transfers, and status transitions are displayed chronologically.

4. **Given** salary-related metadata changes, **When** the change is recorded, **Then** only the metadata (date, change type, approver) is stored, not actual salary values.

---

### User Story 4 - Organizational Structure & Reporting Lines (Priority: P2)

HR administrators need to maintain accurate organizational placement for employees including department, business unit, location, and reporting hierarchies that can be queried at any point in time.

**Why this priority**: Organizational structure affects approvals, access rights, and reporting. Historical accuracy is needed for compliance audits.

**Independent Test**: Can be fully tested by assigning an employee to a department with a reporting manager, making organizational changes, and querying the org chart at different dates.

**Acceptance Scenarios**:

1. **Given** an employee record, **When** HR assigns department, business unit, location, job level, and reporting manager, **Then** all organizational placement data is saved with effective date.

2. **Given** an organizational change (department transfer), **When** HR updates the placement, **Then** the previous assignment is preserved in history with the new assignment effective from a specified date.

3. **Given** a complex organization, **When** a manager queries their reporting structure, **Then** the system returns both direct and indirect reports in a hierarchical view.

4. **Given** a historical audit requirement, **When** an auditor queries the org structure for "2025-01-01", **Then** the system returns the organizational hierarchy as it existed on that date.

---

### User Story 5 - Document & Evidence Management (Priority: P2)

HR administrators need to store, track, and manage employee-related documents including contracts, certificates, agreements, and compliance evidence with proper lifecycle management.

**Why this priority**: Documents are legal evidence for employment relationships and compliance. Proper management reduces legal risk and supports audits.

**Independent Test**: Can be fully tested by uploading various document types for an employee, marking some as expired, and verifying access restrictions for sensitive documents.

**Acceptance Scenarios**:

1. **Given** an employee, **When** HR uploads an employment contract, **Then** the system stores the document with metadata (type, upload date, effective date, expiry date if applicable).

2. **Given** a document with expiry date, **When** the expiry date approaches, **Then** the system flags the document for renewal and notifies relevant HR personnel.

3. **Given** a disciplinary document (restricted type), **When** a regular HR staff attempts to view it, **Then** access is denied unless they have discipline record access permissions.

4. **Given** multiple versions of the same document type, **When** a new version is uploaded, **Then** the previous version is marked as "superseded" but remains accessible in history.

---

### User Story 6 - Asset & Access Management (Priority: P2)

HR administrators need to track company assets assigned to employees and system access registrations, particularly important for onboarding and offboarding workflows.

**Why this priority**: Asset tracking prevents loss and ensures proper handover during offboarding. Access tracking is essential for security and compliance.

**Independent Test**: Can be fully tested by assigning assets and access during onboarding, then processing offboarding to verify return tracking and access revocation.

**Acceptance Scenarios**:

1. **Given** a new employee onboarding, **When** IT assigns laptop and badge, **Then** the system records asset assignment with serial numbers, assignment date, and assignee acknowledgment.

2. **Given** an employee with assigned assets, **When** they are offboarded, **Then** the system generates an asset return checklist and tracks return status for each item.

3. **Given** system access (email, VPN, internal tools), **When** access is provisioned, **Then** the system records access type, grant date, and approver.

4. **Given** an offboarding employee, **When** access is revoked, **Then** the system records revocation date and confirms all accesses are terminated.

---

### User Story 7 - Leave & Attendance Summary (Priority: P2)

HR administrators need an HR-level view of leave entitlements, usage, and attendance summaries for workforce planning and compliance tracking.

**Why this priority**: Leave and attendance data is critical for payroll calculation and labor law compliance. HR needs summary views for management decisions.

**Independent Test**: Can be fully tested by reviewing an employee's leave entitlement, recording leave usage, and generating attendance summary for a period.

**Acceptance Scenarios**:

1. **Given** an employee with configured leave types, **When** HR views their leave profile, **Then** the system displays entitlement and remaining balance per leave type.

2. **Given** approved leave requests, **When** HR generates a usage report, **Then** the system shows leave taken by type with dates and approval metadata.

3. **Given** attendance records, **When** HR views attendance summary, **Then** the system shows absence, late, and early leave counts for the period.

---

### User Story 8 - Onboarding & Offboarding Checklists (Priority: P2)

HR administrators need customizable checklists to ensure consistent execution of onboarding and offboarding processes with status tracking.

**Why this priority**: Checklists ensure nothing is missed during critical employee transitions. Incomplete offboarding creates security and legal risks.

**Independent Test**: Can be fully tested by initiating onboarding for a new hire, completing checklist items, and verifying status updates and dependencies with asset/access modules.

**Acceptance Scenarios**:

1. **Given** a new hire, **When** onboarding is initiated, **Then** the system creates an onboarding checklist based on employee type/department with standard items.

2. **Given** an onboarding checklist, **When** HR marks items complete, **Then** the system tracks completion percentage and responsible parties.

3. **Given** an offboarding employee, **When** offboarding is initiated, **Then** the system creates an offboarding checklist including asset returns and access revocations.

4. **Given** incomplete offboarding items, **When** final offboarding is attempted, **Then** the system warns about pending items (asset not returned, access not revoked).

---

### User Story 9 - Work Pattern & Schedule Assignment (Priority: P3)

HR administrators need to assign work patterns (onsite/remote/hybrid), working time models, and schedules to employees for attendance and leave calculation.

**Why this priority**: Work patterns affect how attendance is calculated and what facilities/access employees need. Important but builds on core data.

**Independent Test**: Can be fully tested by assigning different work patterns to employees and verifying the patterns affect attendance validation rules.

**Acceptance Scenarios**:

1. **Given** an employee, **When** HR assigns work type (onsite/remote/hybrid), **Then** the system records the work type with effective date.

2. **Given** an employee, **When** HR assigns a working time model (fixed/shift/flexible), **Then** the model affects future attendance calculations.

3. **Given** an employee with weekly schedule, **When** HR updates rest days, **Then** the system records which days are working days vs. rest days.

---

### User Story 10 - Performance & Development Records (Priority: P3)

HR administrators with appropriate permissions need to track performance evaluation cycles, KPIs, training records, and skill competencies.

**Why this priority**: Performance data is sensitive and optional. Not all organizations need it initially but the structure should support future use.

**Independent Test**: Can be fully tested by creating evaluation cycles, linking KPI references, and recording training completions for select employees.

**Acceptance Scenarios**:

1. **Given** appropriate HR permissions, **When** accessing an employee's performance section, **Then** the system displays evaluation history if records exist.

2. **Given** a training completion, **When** HR records it, **Then** the system captures training name, date, provider, and certification if applicable.

3. **Given** skill tags, **When** HR assigns competencies, **Then** skills are linked to the employee profile for searchability.

---

### User Story 11 - Discipline & Compliance Records (Priority: P3)

Senior HR personnel with elevated permissions need to record and access disciplinary actions with proper confidentiality controls.

**Why this priority**: Disciplinary records are highly sensitive and legally significant. Restricted access ensures privacy while supporting compliance.

**Independent Test**: Can be fully tested by creating disciplinary records under elevated permissions and verifying access denial for regular HR staff.

**Acceptance Scenarios**:

1. **Given** senior HR with discipline access, **When** creating a disciplinary record, **Then** the system captures severity, effective date, expiry date, and supporting documents.

2. **Given** a disciplinary record, **When** regular HR staff attempts to view, **Then** access is denied with appropriate message.

3. **Given** a disciplinary record with expiry, **When** the expiry date passes, **Then** the record remains in history but is flagged as expired.

---

### User Story 12 - Multi-Tenant Data Isolation (Priority: P1)

System administrators need assurance that employee data is strictly isolated between tenants with no possibility of cross-tenant access.

**Why this priority**: For a SaaS product, tenant isolation is non-negotiable for security, privacy, and legal compliance.

**Independent Test**: Can be fully tested by creating employees in two different tenants and verifying that queries from one tenant cannot access or even detect employees in another tenant.

**Acceptance Scenarios**:

1. **Given** Tenant A and Tenant B, **When** an admin in Tenant A queries employees, **Then** only Tenant A employees are returned regardless of query parameters.

2. **Given** a direct employee ID, **When** Tenant A attempts to access an employee belonging to Tenant B, **Then** the system returns "not found" rather than "access denied" (to prevent enumeration).

3. **Given** tenant-specific configurations (custom fields, policies), **When** Tenant A creates custom fields, **Then** those fields are not visible or accessible to Tenant B.

---

### User Story 13 - Audit Trail & Governance (Priority: P1)

Compliance officers and auditors need complete, immutable audit logs for all employee data changes across all data domains.

**Why this priority**: Audit trails are legally required in many jurisdictions and essential for HR governance. They must be implemented from the start, not retrofitted.

**Independent Test**: Can be fully tested by making changes across multiple data domains, then querying the audit log to verify all changes are captured with full context.

**Acceptance Scenarios**:

1. **Given** any employee data change, **When** the change is saved, **Then** the audit log records who, what, when, previous value, new value, and reason (if provided).

2. **Given** audit logs, **When** a compliance officer queries by employee or date range, **Then** all relevant changes are returned in chronological order.

3. **Given** audit log entries, **When** any user attempts to modify them, **Then** the system prevents modification (immutable records).

4. **Given** multi-tenant setup, **When** tenant A queries audit logs, **Then** only tenant A audit entries are visible.

---

### Edge Cases

- What happens when an employee has duplicate government IDs with different employees?
  - System validates uniqueness within tenant and rejects duplicates.
  
- How does the system handle an employee rehire (same person, new employment period)?
  - Create new employment record linked to same identity; previous employment history remains accessible.

- What happens when an employee transitions status but has pending checklist items?
  - System allows transition but flags incomplete items; critical items may block transition depending on configuration.

- How does the system handle backdated effective dates for changes?
  - System allows backdated changes with appropriate warnings; all intermediate state queries reflect the change.

- What happens when an organization restructure affects many employees?
  - Bulk update capability with single effective date; all changes recorded individually for audit purposes.

---

## Requirements *(mandatory)*

### Functional Requirements

**Identity & Legal Profile**
- **FR-001**: System MUST store internal employee identifier, legal names (Thai/English), date of birth, nationality, and marital status.
- **FR-002**: System MUST support Thai citizen ID (13 digits) with format validation or passport with country and expiry date.
- **FR-003**: System MUST store emergency contact information with multiple contacts per employee.
- **FR-004**: System MUST classify identity data as Sensitive Personal Data and restrict access using Fixed System Roles (Admin, HR Manager, HR Staff, Manager, Employee).

**Contact & Address**
- **FR-005**: System MUST store registered address and current address separately.
- **FR-006**: System MUST store personal and corporate contact channels (phone, email).
- **FR-007**: System MUST track address changes over time with effective dates.

**Employment Core & Status**
- **FR-008**: System MUST record employment start date, type (permanent/contract/temporary/intern), and status (probation/active/suspended/resigned/terminated).
- **FR-009**: System MUST track contract end date for fixed-term employees and probation completion date.
- **FR-010**: System MUST record termination reason and effective date upon offboarding.
- **FR-011**: System MUST preserve all employment status transitions in history (no destructive updates).

**Organizational Placement**
- **FR-012**: System MUST assign job title, job level/grade, department, business unit, and location for each employee.
- **FR-013**: System MUST record direct and indirect reporting lines.
- **FR-014**: System MUST support historical queries of organizational placement at any point in time.

**Employment History & Change Tracking**
- **FR-015**: System MUST record all changes to position, department, and status with previous value, new value, effective date, reason, and the user who performed the change (acting as approver).
- **FR-016**: System MUST support salary-related change metadata without storing actual salary values.

**Work Pattern & Schedule**
- **FR-017**: System MUST assign work type (onsite/remote/hybrid), working time model (fixed/shift/flexible), and work calendar to employees.
- **FR-018**: System MUST record weekly rest days per employee.

**Leave & Attendance**
- **FR-019**: System MUST display leave entitlement and balance per leave type.
- **FR-020**: System MUST provide leave usage history with approval metadata.
- **FR-021**: System MUST summarize attendance (absence, late, early leave) at HR level.

**Document Management**
- **FR-022**: System MUST store document metadata (type, filename, upload date, effective date, expiry date) with file reference.
- **FR-023**: System MUST support document lifecycle states (active/expired/superseded).
- **FR-024**: System MUST restrict access to disciplinary documents by role.

**Asset & Access**
- **FR-025**: System MUST track company asset assignments (IT equipment, badges) with serial numbers and assignee.
- **FR-026**: System MUST track system access registrations (email, VPN, internal systems).
- **FR-027**: System MUST support asset return tracking during offboarding.

**Performance & Development**
- **FR-028**: System MUST support performance evaluation cycle references.
- **FR-029**: System MUST store training and development records.
- **FR-030**: System MUST support skill/competency tagging per employee.
- **FR-031**: System MUST restrict performance data visibility by role.

**Discipline & Compliance**
- **FR-032**: System MUST store disciplinary records with severity level, effective date, expiry date, and supporting documents.
- **FR-033**: System MUST highly restrict access to disciplinary records.

**Onboarding & Offboarding**
- **FR-034**: System MUST generate onboarding checklist per employee type/department.
- **FR-035**: System MUST generate offboarding checklist with dependencies on asset and access modules.
- **FR-036**: System MUST track checklist item completion status.

**Audit & Governance**
- **FR-037**: System MUST log all employee data changes with who, what, when, previous value, new value, and reason.
- **FR-038**: System MUST make audit logs immutable (no modifications after creation).
- **FR-039**: System MUST isolate audit logs per tenant.

**Multi-Tenant**
- **FR-040**: System MUST isolate employee data strictly per tenant.
- **FR-041**: System MUST support tenant-specific configurations including **Rich Custom Fields** (Text, Number, Date, Boolean, Dropdown/Select, File Attachment, and Entity Reference).
- **FR-042**: System MUST prevent cross-tenant access under all circumstances.

---

### Key Entities

- **Employee**: Central entity representing a person employed by a tenant. Links to all data domains.
- **EmployeeIdentity**: Sensitive identity data (Thai ID, passport, DOB, nationality). One-to-one with Employee.
- **EmployeeAddress**: Address records with types (registered, current) and effective dates. One-to-many with Employee.
- **EmploymentRecord**: Employment core data including dates, type, status. Supports history through effective dating.
- **OrganizationalPlacement**: Department, business unit, job title, level, manager assignments with effective dates.
- **ChangeHistory**: Immutable record of all field-level changes across domains.
- **EmployeeDocument**: Document metadata with file reference, type, lifecycle state.
- **AssetAssignment**: Company assets assigned to employee with assignment/return dates.
- **AccessGrant**: System access provisioned/revoked for employee.
- **WorkPattern**: Work type, schedule, calendar assignments.
- **LeaveEntitlement**: Leave type allocation and balance.
- **OnboardingChecklist / OffboardingChecklist**: Task items with status for lifecycle transitions.
- **PerformanceRecord**: Evaluation cycle references (optional module).
- **DisciplineRecord**: Restricted access disciplinary records.
- **AuditLog**: Immutable change log per tenant.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: HR administrators can create a complete employee record covering all 13 data domains in under 15 minutes.
- **SC-002**: Any historical query (e.g., "employee's department on date X") returns accurate results within 2 seconds.
- **SC-003**: 100% of employee data changes are captured in audit logs with full context (who, what, when, values).
- **SC-004**: Cross-tenant data access attempts result in zero successful retrievals (security testing).
- **SC-005**: Onboarding/offboarding checklists achieve 95%+ completion rate before lifecycle transitions.
- **SC-006**: Sensitive data (identity, discipline) access is correctly restricted, verified by role-based access testing.
- **SC-007**: Document expiry notifications are generated 30 days before expiry for 100% of documents with expiry dates.
- **SC-008**: Asset return tracking achieves 100% visibility for offboarding employees with assigned assets.
- **SC-009**: System supports 10,000+ employees per tenant without performance degradation (<3s page load).
- **SC-010**: Thai labor compliance requirements (citizen ID format, name fields) pass validation for all applicable employees.

---

## Assumptions

1. **Existing Database**: The current PostgreSQL database can be extended with new tables/columns; no database migration is required.
2. **Thai Names**: Thai names will be stored as separate fields (prefix, first, middle, last in Thai) alongside English name equivalents.
3. **Salary Data**: Actual salary values are stored in a separate Payroll module; this module only tracks metadata about salary-change events.
4. **File Storage**: Documents are stored as file references (URLs or paths) with metadata in the database; actual file storage is handled externally.
5. **Authentication**: User authentication is already implemented; this spec focuses on authorization/access control at the feature level.
6. **Tenant Context**: The current system already supports multi-tenancy through company/tenant ID; this spec builds on that foundation.
7. **Effective Dating**: Historical data uses effective date ranges (valid_from, valid_to) pattern for point-in-time queries.
8. **Leave System**: The existing leave system will be integrated rather than rebuilt; this spec covers the HR summary view.

---

## Dependencies

- **Existing Employee Entity**: Current employee table/model must be assessed for extension vs. restructuring.
- **Authentication System**: Role-based access control depends on existing user/role system.
- **File Storage**: Document management requires integration with file storage service.
- **Leave Module**: Leave entitlement display requires integration with existing leave management.
- **Attendance Module**: Attendance summary requires integration with existing attendance system.
