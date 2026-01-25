# Feature Specification: Sales Department Module

**Feature Branch**: `011-sales-department`  
**Created**: 2026-01-22  
**Status**: Draft  
**Input**: User description: "Add Sales Department feature for sales team including quotation creation, client/customer base contact management, project tracking, work interval notifications, and pipeline management for SME businesses"

## Overview

This module provides a comprehensive sales management system designed for SME sales teams. It enables efficient customer relationship management, quotation generation, project pipeline tracking, and proactive work notifications to ensure timely follow-ups and project delivery.

## Clarifications

### Session 2026-01-22

- Q: What fields should be included in the Quotation entity? → A: Comprehensive 13-section structure provided:
  1. Company Information (Supplier) - Name TH/EN, Logo, Address, Phone, Email, Website, Tax ID, Fax
  2. Quotation Header - Quotation No, Template Code, Version, Status, Issue Date, Valid Until, Project/Reference, Currency, VAT Rate, WHT Rate, Warranty Period
  3. Customer Information - Company Name, Address, Tax ID, Contact Person (Attention To, Position, Phone, Email)
  4. Payment & Commercial Terms - Payment Term Description, Payment Milestones (M1/M2/M3 with %), Delivery Timeline, Service Dates
  5. Quotation Items - Item No, Type (Service/Product/Discount/Adjustment), Description, Phase/Section, Qty, Unit, Unit Price, Line Discount, Line Amount; plus Section Headers
  6. Discount & Adjustment - Special Discount (Name, Type, Value), Promotional Discount
  7. Price Summary - Subtotal, Total Discount, Total Before VAT, VAT Amount, Grand Total, Amount in Words (TH/EN)
  8. Maintenance Agreement (Optional) - MA Included, Free Period, Rate, Amount, Coverage, Dates
  9. Warranty - Included, Duration, Coverage, Start Condition  
  10. Terms & Conditions - Price Validity, Payment/Delivery/Warranty/MA Conditions, WHT Statement, Scope Exclusion, CR Policy, Governing Law, Confidentiality
  11. Acceptance & Signature - Supplier and Customer authorized names, positions, signatures, dates; Company Seal flag
  12. System/Audit Fields (Backend only) - Created/Updated/Approved By+Date, Sent/Accepted/Rejected Date, Rejection Reason
  13. Footer/Document Control - Confidentiality Notice, Contact Reminder, Page Numbers
  
- Q: Are all quotation fields mandatory? → A: No, users may choose to leave some values empty. Required fields are marked in the data model.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer/Client Management (Priority: P1)

Sales representatives need to maintain a centralized database of customers and potential clients, including contact information, company details, and interaction history, to build and maintain strong business relationships.

**Why this priority**: Customer data is the foundation of all sales activities. Without organized customer information, no other sales functions (quotations, projects, follow-ups) can operate effectively. This is the core CRM capability.

**Independent Test**: Can be fully tested by creating, viewing, editing, and searching customers. Delivers value immediately by replacing spreadsheets or paper records.

**Acceptance Scenarios**:

1. **Given** a sales rep is on the Customers page, **When** they click "Add Customer", **Then** a form appears allowing entry of customer name, company, phone, email, address, and notes.
2. **Given** a customer exists in the system, **When** a sales rep searches by name or company, **Then** matching results appear within 2 seconds.
3. **Given** a customer profile is open, **When** a sales rep updates contact details, **Then** changes are saved and timestamped with the modifier's name.
4. **Given** multiple customers exist, **When** viewing the customer list, **Then** customers are displayed with pagination (20 per page) and can be sorted by name, company, or date added.
5. **Given** a customer profile, **When** viewing the profile, **Then** all interaction history (quotations sent, projects, notes) is visible in chronological order.

---

### User Story 2 - Quotation Creation & Management (Priority: P1)

Sales representatives need to create professional quotations quickly, customize line items and pricing, and send them to customers for approval to close deals efficiently.

**Why this priority**: Quotations are the primary sales tool that directly leads to revenue. Fast, professional quotation generation is critical for SME competitiveness.

**Independent Test**: Can be fully tested by creating a quotation with line items, generating a PDF, and tracking its status. Delivers immediate value for sales closing workflow.

**Acceptance Scenarios**:

1. **Given** a sales rep is creating a new quotation, **When** they select a customer, **Then** customer details auto-populate in the quotation header.
2. **Given** a quotation is being created, **When** adding line items, **Then** each item can have: description, quantity, unit price, discount percentage, and calculated total.
3. **Given** a quotation has line items, **When** the sales rep views the quotation, **Then** subtotal, discount, VAT (7%), and grand total are calculated automatically.
4. **Given** a completed quotation, **When** the sales rep clicks "Generate PDF", **Then** a professional PDF is generated with company logo, quotation number, date, validity period, and terms.
5. **Given** a quotation is created, **When** viewing quotation list, **Then** each quotation shows: number, customer name, amount, status (Draft/Sent/Accepted/Rejected/Expired), and date.
6. **Given** a quotation is sent to customer, **When** the customer responds, **Then** the sales rep can update status and add notes about negotiations.
7. **Given** a quotation is accepted, **When** converting to project, **Then** a new project is created with quotation details pre-filled.

---

### User Story 3 - Project Pipeline & Tracking (Priority: P2)

Sales representatives and managers need to track active projects from quotation acceptance through delivery, monitoring progress, milestones, and deadlines to ensure successful project completion.

**Why this priority**: Once quotations become projects, tracking is essential for delivery and customer satisfaction. However, this depends on having customers and quotations first.

**Independent Test**: Can be fully tested by creating a project, updating its status through stages, and viewing progress. Delivers value for project visibility and accountability.

**Acceptance Scenarios**:

1. **Given** an accepted quotation, **When** converting to project, **Then** a project is created with: project name, customer reference, start date, expected end date, and value.
2. **Given** a project list exists, **When** viewing the pipeline, **Then** projects are displayed in a Kanban board with columns: New, In Progress, Review, Completed, On Hold.
3. **Given** a project is active, **When** updating status, **Then** the project can be dragged to a new column and the change is logged with timestamp and user.
4. **Given** a project is open, **When** viewing details, **Then** sales rep can see: project timeline, linked quotation, customer info, notes/updates, and attached documents.
5. **Given** multiple projects exist, **When** filtering, **Then** projects can be filtered by status, customer, date range, and assigned sales rep.
6. **Given** a project is overdue, **When** the deadline passes, **Then** the project is visually highlighted in red on the pipeline view.

---

### User Story 4 - Work Interval Notifications & Follow-ups (Priority: P2)

Sales representatives need automated reminders for follow-up activities, quotation expirations, and project milestones to ensure timely action and prevent missed opportunities.

**Why this priority**: Automated notifications prevent deals from falling through the cracks. This enhances productivity of existing sales workflows (customers, quotations, projects).

**Independent Test**: Can be fully tested by setting up follow-up reminders and receiving notifications. Delivers value by automating manual reminder tracking.

**Acceptance Scenarios**:

1. **Given** a customer profile, **When** a sales rep sets a follow-up date, **Then** a reminder is scheduled for that date and appears in the notification center.
2. **Given** a quotation with validity period, **When** the quotation is about to expire (3 days before), **Then** the assigned sales rep receives a notification.
3. **Given** a project with milestones, **When** a milestone date approaches (1 day before), **Then** the assigned team member receives a notification.
4. **Given** notifications exist, **When** a user clicks on a notification, **Then** they are navigated directly to the relevant customer/quotation/project.
5. **Given** a notification is received, **When** the user marks it as read, **Then** the notification moves to history and is no longer shown in active notifications.
6. **Given** user preferences, **When** configuring notifications, **Then** users can enable/disable email notifications in addition to in-app notifications.

---

### User Story 5 - Sales Dashboard & Analytics (Priority: P3)

Sales managers and representatives need a dashboard showing key metrics, pipeline value, and performance indicators to make data-driven decisions and track sales team effectiveness.

**Why this priority**: Analytics provide insights but are not essential for core sales operations. Can be added after fundamental features (customers, quotations, projects) are working.

**Independent Test**: Can be fully tested by viewing dashboard with sample data. Delivers value for sales visibility and planning.

**Acceptance Scenarios**:

1. **Given** a user opens the Sales module, **When** the dashboard loads, **Then** key metrics are displayed: total pipeline value, quotations this month, conversion rate, active projects.
2. **Given** the dashboard is visible, **When** viewing charts, **Then** a funnel chart shows: leads → quotations → projects → completed deals.
3. **Given** a date range selector, **When** changing the period, **Then** all metrics and charts update to reflect the selected period.
4. **Given** a sales manager views the dashboard, **When** looking at team metrics, **Then** individual sales rep performance is visible (quotations created, projects won, value generated).
5. **Given** dashboard data, **When** hovering over chart elements, **Then** detailed tooltips show specific numbers and percentages.

---

### User Story 6 - Product/Service Catalog (Priority: P3)

Sales representatives need a catalog of standard products and services with pricing to quickly add items to quotations without re-entering details each time.

**Why this priority**: A catalog speeds up quotation creation but sales can function initially with manual entry. This is an efficiency enhancement for existing quotation workflow.

**Independent Test**: Can be fully tested by creating catalog items and using them in quotations. Delivers value by reducing data entry time.

**Acceptance Scenarios**:

1. **Given** an admin user, **When** accessing the catalog, **Then** they can add new products/services with: name, SKU (optional), description, unit price, and unit of measure.
2. **Given** products exist in catalog, **When** creating a quotation, **Then** sales rep can search and select products to auto-fill line item details.
3. **Given** a product is selected, **When** adding to quotation, **Then** the default price is populated but can be overridden for this quotation.
4. **Given** multiple catalog items, **When** viewing the catalog list, **Then** items can be searched, sorted, and filtered by category.
5. **Given** a catalog item, **When** editing, **Then** changes are versioned and do not affect existing quotations that used previous pricing.

---

### Edge Cases

- What happens when a customer is deleted but has associated quotations/projects? → Soft delete: Customer is marked inactive but data preserved for historical records.
- How does system handle quotation number sequence when multiple sales reps create simultaneously? → System generates unique sequential number with year prefix (e.g., QT2026-0001).
- What happens when a project deadline is updated after notifications were sent? → Existing notifications are cleared and new ones scheduled based on updated dates.
- How does the system handle offline access? → Changes made offline are synced when connection restores; conflicts resolved by latest timestamp.
- What happens when quotation validity expires while customer is reviewing? → Status changes to "Expired" but sales rep can extend validity if negotiations are ongoing.
- How are currency and VAT handled for international customers? → Default is THB with 7% VAT; admin can configure additional currencies and tax rates per company settings.

## Requirements *(mandatory)*

### Functional Requirements

**Customer Management**
- **FR-001**: System MUST allow creation of customer records with: name, company name, phone, email, address, and custom notes.
- **FR-002**: System MUST provide search functionality for customers by name, company, email, or phone number.
- **FR-003**: System MUST maintain an audit trail of all customer record modifications with timestamp and user.
- **FR-004**: System MUST support customer categorization with tags (e.g., Lead, Active, VIP, Inactive).
- **FR-005**: System MUST allow attachment of files (contracts, proposals) to customer profiles.

**Quotation Management**

*Document Structure*
- **FR-006**: System MUST generate unique quotation numbers in format QT[YEAR]-[SEQUENCE] (e.g., QT2026-0001).
- **FR-007**: System MUST support quotation versioning with automatic version numbering.
- **FR-008**: System MUST track quotation status: Draft / Issued / Accepted / Rejected / Expired.
- **FR-009**: System MUST allow setting quotation validity period (default 30 days from issue date).
- **FR-010**: System MUST support template codes for different quotation types.
- **FR-011**: System MUST support project/reference linking with project name, code, and reference document fields.

*Company Information (Supplier)*
- **FR-012**: System MUST auto-populate supplier company information (TH/EN names, logo, address, phone, email, website, Tax ID, fax) from company settings.
- **FR-013**: System MUST allow admin to configure company information in company settings.

*Customer Information*
- **FR-014**: System MUST copy customer details (company name, address, Tax ID, contact person, position, phone, email) to quotation at creation time.
- **FR-015**: System MUST allow editing of customer details within quotation without affecting master customer record.

*Commercial Terms*
- **FR-016**: System MUST support multiple currencies (default THB, configurable USD and others).
- **FR-017**: System MUST support configurable VAT rate (default 7%).
- **FR-018**: System MUST support configurable Withholding Tax rate (default 3%).
- **FR-019**: System MUST allow setting warranty period in months.

*Payment Terms & Milestones*
- **FR-020**: System MUST allow free-text payment term description.
- **FR-021**: System MUST support payment milestones with: milestone code (M1/M2/M3), description, and payment percentage.
- **FR-022**: System MUST validate that payment milestone percentages sum to 100%.
- **FR-023**: System MUST support delivery timeline, service start date, and service end date fields.

*Line Items*
- **FR-024**: System MUST allow line items with: item type (Service/Product/Discount/Adjustment), description (multi-line), phase/section name, quantity, unit (Job/Man-day/Month/Piece/etc.), unit price, line discount (None/%/Amount), and calculated line amount.
- **FR-025**: System MUST support section/phase headers (non-price items) for grouping line items with: title, description, and display order.
- **FR-026**: System MUST allow drag-and-drop reordering of line items.
- **FR-027**: System MUST auto-calculate line amount as (Quantity × Unit Price) - Line Discount.

*Discounts & Adjustments*
- **FR-028**: System MUST support special discount with: name, type (%/Amount), value, and calculated amount.
- **FR-029**: System MUST support promotional/ontop discount with: name and amount.
- **FR-030**: System MUST apply discounts in order: line discounts first, then special discount, then promotional discount.

*Price Summary*
- **FR-031**: System MUST auto-calculate: Subtotal, Total Discount, Total Before VAT, VAT Amount, and Grand Total.
- **FR-032**: System MUST auto-generate Amount in Words in Thai language.
- **FR-033**: System MUST optionally auto-generate Amount in Words in English language.

*Maintenance Agreement (Optional)*
- **FR-034**: System MUST support optional Maintenance Agreement fields: included flag, free period, rate %, annual amount, coverage description, start date, end date.

*Warranty (Optional)*
- **FR-035**: System MUST support optional Warranty fields: included flag, duration months, coverage description, start condition (e.g., "Go-live date").

*Terms & Conditions*
- **FR-036**: System MUST support configurable Terms & Conditions text blocks: price validity, payment conditions, delivery conditions, warranty conditions, MA conditions, WHT statement, scope exclusion, change request policy, governing law, confidentiality statement.
- **FR-037**: System MUST allow saving Terms & Conditions templates for reuse.

*Acceptance & Signature*
- **FR-038**: System MUST support signature section with: supplier authorized name/position/signature/date and customer authorized name/position/signature/date.
- **FR-039**: System MUST support company seal required flag.

*PDF Generation*
- **FR-040**: System MUST generate professional PDF quotations with: company branding, all quotation sections, and configurable footer (confidentiality notice, contact reminder, page numbers).
- **FR-041**: System MUST include document control footer with page number and total pages.

*Audit & Lifecycle*
- **FR-042**: System MUST maintain audit trail: Created By/Date, Updated By/Date, Approved By/Date (if workflow enabled), Sent Date, Accepted Date, Rejected Date, Rejection Reason.
- **FR-043**: System MUST allow conversion of accepted quotations to projects with pre-filled data.

**Project Tracking**
- **FR-044**: System MUST display projects in a Kanban-style pipeline with configurable stages.
- **FR-045**: System MUST allow drag-and-drop project status updates in pipeline view.
- **FR-046**: System MUST track project: name, customer, value, start date, expected end date, and status.
- **FR-047**: System MUST link projects to source quotations for traceability.
- **FR-048**: System MUST visually indicate overdue projects (past expected end date).
- **FR-049**: System MUST allow addition of notes and file attachments to projects.

**Notifications**
- **FR-050**: System MUST send in-app notifications for: follow-up reminders, quotation expiry (3 days before), project milestone reminders.
- **FR-051**: System MUST optionally send email notifications based on user preferences.
- **FR-052**: System MUST allow users to schedule follow-up reminders on customer profiles.
- **FR-053**: System MUST allow marking notifications as read and maintain notification history.
- **FR-054**: System MUST navigate to relevant entity when notification is clicked.

**Dashboard & Analytics**
- **FR-055**: System MUST display a sales dashboard with: total pipeline value, quotations this month, conversion rate, active projects count.
- **FR-056**: System MUST display a sales funnel visualization showing progression from quotation to completed project.
- **FR-057**: System MUST allow filtering dashboard data by date range.

**Product Catalog**
- **FR-058**: System MUST allow admin users to manage a product/service catalog with: name, SKU, description, unit price, unit of measure, category.
- **FR-059**: System MUST allow sales reps to select catalog items when creating quotation line items.
- **FR-060**: Catalog price changes MUST NOT affect existing quotations (versioned pricing).

**Multi-tenancy & Security**
- **FR-061**: System MUST isolate sales data by company (tenant) - sales team can only see their company's data.
- **FR-062**: System MUST apply role-based access: Sales Rep (own data), Sales Manager (team data), Admin (all data + config).

### Key Entities

#### Customer Entity

Represents a client or prospect with contact details, company information, tags, and interaction history.

| Field                 | Description                                  | Required |
| --------------------- | -------------------------------------------- | -------- |
| Customer Company Name | Official company name                        | Yes      |
| Customer Address      | Full business address                        | Yes      |
| Customer Tax ID       | Tax identification number                    | Optional |
| Attention To (Name)   | Primary contact person name                  | Yes      |
| Position / Title      | Contact person's job title                   | Optional |
| Phone                 | Contact phone number                         | Yes      |
| Email                 | Contact email address                        | Yes      |
| Tags                  | Categorization (Lead, Active, VIP, Inactive) | Optional |
| Notes                 | Free-form notes                              | Optional |

Related to: many Quotations, many Projects. Supports soft delete.

---

#### Quotation Entity (Complete Data Model)

A formal price proposal containing comprehensive business documentation fields.

**1️⃣ Company Information (Supplier - from Company Settings)**

| Field             | Description               | Required |
| ----------------- | ------------------------- | -------- |
| Company Name (TH) | Thai company name         | Yes      |
| Company Name (EN) | English company name      | Optional |
| Company Logo      | Logo image for PDF        | Yes      |
| Company Address   | Full business address     | Yes      |
| Company Phone     | Business phone            | Yes      |
| Company Email     | Business email            | Yes      |
| Company Website   | Company URL               | Optional |
| Company Tax ID    | Tax identification number | Yes      |
| Company Fax       | Fax number                | Optional |

**2️⃣ Quotation Header (Document Identity)**

| Field                | Description                                     | Required   |
| -------------------- | ----------------------------------------------- | ---------- |
| Quotation No         | Unique identifier (format: QT[YEAR]-[SEQ])      | Yes (auto) |
| Template Code        | Reference to quotation template                 | Optional   |
| Version              | Document version number                         | Yes (auto) |
| Status               | Draft / Issued / Accepted / Rejected / Expired  | Yes        |
| Issue Date           | Date quotation was issued                       | Yes        |
| Valid Until Date     | Expiration date (default: Issue Date + 30 days) | Yes        |
| Project Name         | Associated project name                         | Optional   |
| Project Code         | Project reference code                          | Optional   |
| Reference Document   | Proposal or RFQ reference                       | Optional   |
| Customer ID          | Internal customer reference                     | Yes        |
| Currency             | THB / USD (default: THB)                        | Yes        |
| VAT Rate             | Tax rate (default: 7%)                          | Yes        |
| Withholding Tax Rate | WHT rate (default: 3%)                          | Optional   |
| Warranty Period      | Warranty months (default from settings)         | Optional   |

**3️⃣ Customer Information (Copied from Customer at creation)**

| Field                 | Description             | Required |
| --------------------- | ----------------------- | -------- |
| Customer Company Name | Customer's company name | Yes      |
| Customer Address      | Customer's address      | Yes      |
| Customer Tax ID       | Customer's tax ID       | Optional |
| Attention To (Name)   | Contact person name     | Yes      |
| Position / Title      | Contact person title    | Optional |
| Phone                 | Contact phone           | Yes      |
| Email                 | Contact email           | Yes      |

**4️⃣ Payment & Commercial Terms**

| Field                    | Description                           | Required |
| ------------------------ | ------------------------------------- | -------- |
| Payment Term Description | Free text or structured payment terms | Optional |
| Delivery Timeline        | Expected delivery description         | Optional |
| Service Start Date       | Project/service start date            | Optional |
| Service End Date         | Project/service end date              | Optional |

**Payment Milestones (sub-entity)**

| Field                 | Description                    | Required |
| --------------------- | ------------------------------ | -------- |
| Milestone Code        | M1 / M2 / M3 identifier        | Yes      |
| Milestone Description | Description of milestone       | Yes      |
| Payment Percentage    | % of total to pay at milestone | Yes      |

**5️⃣ Quotation Items (Line Items)**

**5.1 Standard Line Item**

| Field                | Description                               | Required   |
| -------------------- | ----------------------------------------- | ---------- |
| Item No              | Sequential line number                    | Yes (auto) |
| Item Type            | Service / Product / Discount / Adjustment | Yes        |
| Description          | Multi-line item description               | Yes        |
| Phase / Section Name | Grouping section name                     | Optional   |
| Quantity             | Number of units                           | Yes        |
| Unit                 | Job / Man-day / Month / Piece / etc.      | Yes        |
| Unit Price           | Price per unit                            | Yes        |
| Line Discount Type   | None / % / Amount                         | Yes        |
| Line Discount Value  | Discount value                            | Optional   |
| Line Amount          | Calculated: (Qty × Price) - Discount      | Yes (auto) |

**5.2 Section/Phase Header (Non-price line)**

| Field               | Description              | Required |
| ------------------- | ------------------------ | -------- |
| Section Type        | "Phase Header" indicator | Yes      |
| Section Title       | Section heading text     | Yes      |
| Section Description | Optional description     | Optional |
| Display Order       | Ordering position        | Yes      |

**6️⃣ Discount & Adjustment**

| Field                   | Description                | Required        |
| ----------------------- | -------------------------- | --------------- |
| Special Discount Name   | Name of discount           | Optional        |
| Special Discount Type   | % / Amount                 | Optional        |
| Special Discount Value  | Discount value             | Optional        |
| Special Discount Amount | Calculated discount amount | Optional (auto) |
| Promotion Name          | Promotional discount name  | Optional        |
| Promotion Amount        | Promotional discount value | Optional        |

**7️⃣ Price Summary (Calculated)**

| Field                | Description                           | Required        |
| -------------------- | ------------------------------------- | --------------- |
| Subtotal             | Sum of all line items before discount | Yes (auto)      |
| Total Discount       | Sum of all discounts                  | Yes (auto)      |
| Total Before VAT     | Subtotal - Total Discount             | Yes (auto)      |
| VAT Amount           | Total Before VAT × VAT Rate           | Yes (auto)      |
| Grand Total          | Total Before VAT + VAT Amount         | Yes (auto)      |
| Amount in Words (TH) | Thai text representation              | Yes (auto)      |
| Amount in Words (EN) | English text representation           | Optional (auto) |

**8️⃣ Maintenance Agreement (Optional)**

| Field                   | Description             | Required |
| ----------------------- | ----------------------- | -------- |
| MA Included             | Yes / No                | Optional |
| MA Free Period          | Free maintenance months | Optional |
| MA Rate                 | Annual MA rate (%)      | Optional |
| MA Amount               | Annual MA cost          | Optional |
| MA Coverage Description | What MA covers          | Optional |
| MA Start Date           | When MA begins          | Optional |
| MA End Date             | When MA ends            | Optional |

**9️⃣ Warranty**

| Field                         | Description          | Required |
| ----------------------------- | -------------------- | -------- |
| Warranty Included             | Yes / No             | Optional |
| Warranty Duration             | Months of warranty   | Optional |
| Warranty Coverage Description | What warranty covers | Optional |
| Warranty Start Condition      | e.g., "Go-live date" | Optional |

**🔟 Terms & Conditions**

| Field                     | Description               | Required |
| ------------------------- | ------------------------- | -------- |
| Price Validity Statement  | How long price is valid   | Optional |
| Payment Condition Text    | Payment terms text        | Optional |
| Delivery Condition Text   | Delivery terms            | Optional |
| Warranty Condition Text   | Warranty terms            | Optional |
| MA Condition Text         | Maintenance terms         | Optional |
| Withholding Tax Statement | WHT applicability         | Optional |
| Scope Exclusion Statement | What's not included       | Optional |
| Change Request Statement  | CR handling policy        | Optional |
| Governing Law             | Legal jurisdiction        | Optional |
| Confidentiality Statement | NDA/confidentiality terms | Optional |

**1️⃣1️⃣ Acceptance & Signature**

| Field                    | Description                 | Required |
| ------------------------ | --------------------------- | -------- |
| Supplier Authorized Name | Supplier signatory name     | Optional |
| Supplier Position        | Supplier signatory title    | Optional |
| Supplier Signature       | Signature image/placeholder | Optional |
| Supplier Signature Date  | Date signed by supplier     | Optional |
| Customer Authorized Name | Customer signatory name     | Optional |
| Customer Position        | Customer signatory title    | Optional |
| Customer Signature       | Signature image/placeholder | Optional |
| Customer Signature Date  | Date signed by customer     | Optional |
| Company Seal Required    | Yes / No                    | Optional |

**1️⃣2️⃣ System/Audit Fields (Backend only - not shown in PDF)**

| Field            | Description                    | Required   |
| ---------------- | ------------------------------ | ---------- |
| Created By       | User who created               | Yes (auto) |
| Created Date     | Creation timestamp             | Yes (auto) |
| Updated By       | Last modifier                  | Yes (auto) |
| Updated Date     | Last modification timestamp    | Yes (auto) |
| Approved By      | Approver (if workflow enabled) | Optional   |
| Approved Date    | Approval timestamp             | Optional   |
| Sent Date        | When sent to customer          | Optional   |
| Accepted Date    | When customer accepted         | Optional   |
| Rejected Date    | When customer rejected         | Optional   |
| Rejection Reason | Why rejected                   | Optional   |

**1️⃣3️⃣ Footer / Document Control**

| Field                  | Description                   | Required   |
| ---------------------- | ----------------------------- | ---------- |
| Confidentiality Notice | Standard confidentiality text | Optional   |
| Contact Reminder       | "For inquiries contact..."    | Optional   |
| Page Number            | Current page                  | Yes (auto) |
| Total Pages            | Total page count              | Yes (auto) |

---

#### QuotationLineItem Entity

Individual product/service line within a quotation (see section 5️⃣ above for fields).

---

#### PaymentMilestone Entity

Payment schedule milestone for a quotation (see section 4️⃣ above for fields).

---

#### Project Entity

An active piece of work derived from an accepted quotation.

| Field             | Description                                               | Required |
| ----------------- | --------------------------------------------------------- | -------- |
| Project Name      | Name of project                                           | Yes      |
| Project Code      | Internal reference code                                   | Optional |
| Customer          | Link to Customer                                          | Yes      |
| Source Quotation  | Link to accepted Quotation                                | Optional |
| Status            | Pipeline stage (New/In Progress/Review/Completed/On Hold) | Yes      |
| Start Date        | Project start                                             | Yes      |
| Expected End Date | Planned completion                                        | Yes      |
| Actual End Date   | Real completion date                                      | Optional |
| Value             | Project value (from quotation)                            | Yes      |
| Notes             | Project notes                                             | Optional |
| Attachments       | Related files                                             | Optional |

---

#### CatalogItem Entity

Standard product or service template with pricing.

| Field           | Description                   | Required   |
| --------------- | ----------------------------- | ---------- |
| Name            | Product/service name          | Yes        |
| SKU             | Stock keeping unit code       | Optional   |
| Description     | Detailed description          | Yes        |
| Unit Price      | Default/Target price          | Yes        |
| Min Price       | Minimum price bound           | Optional   |
| Max Price       | Maximum price bound           | Optional   |
| Unit of Measure | Job / Man-day / Month / Piece | Yes        |
| Category        | Product category              | Optional   |
| Attachments     | Related files (specs, etc.)   | Optional   |
| Is Active       | Available for selection       | Yes        |
| Price History   | Versioned pricing records     | Yes (auto) |

---

#### Notification Entity

System-generated reminder or alert for a user.

| Field              | Description                    | Required   |
| ------------------ | ------------------------------ | ---------- |
| User               | Recipient user                 | Yes        |
| Type               | Follow-up / Expiry / Milestone | Yes        |
| Title              | Notification title             | Yes        |
| Message            | Notification body              | Yes        |
| Source Entity Type | Customer / Quotation / Project | Yes        |
| Source Entity ID   | Link to source                 | Yes        |
| Scheduled Date     | When to deliver                | Yes        |
| Is Read            | Read/unread status             | Yes        |
| Created Date       | Creation timestamp             | Yes (auto) |

---

#### FollowUpReminder Entity

User-created reminder attached to a Customer.

| Field          | Description            | Required |
| -------------- | ---------------------- | -------- |
| Customer       | Link to Customer       | Yes      |
| Scheduled Date | Reminder date          | Yes      |
| Note           | Reminder note          | Optional |
| Created By     | User who set reminder  | Yes      |
| Is Completed   | Whether follow-up done | Yes      |

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sales representatives can create a complete quotation with 5+ line items in under 3 minutes.
- **SC-002**: Customer search returns results within 2 seconds for databases up to 10,000 customers.
- **SC-003**: PDF quotation generation completes within 5 seconds.
- **SC-004**: 90% of users successfully create and send their first quotation without assistance.
- **SC-005**: Quotation-to-project conversion is completed in a single click requiring no additional data entry.
- **SC-006**: Notifications for follow-ups and expirations are delivered at least 24 hours before the scheduled time.
- **SC-007**: Sales dashboard loads within 3 seconds with up to 1 year of data.
- **SC-008**: System supports at least 50 concurrent users per company without performance degradation.
- **SC-009**: All sales data is properly isolated by tenant; no cross-company data leakage occurs.
- **SC-010**: Users report 80%+ satisfaction with the quotation creation process in post-launch survey.

## Assumptions

1. **VAT Rate**: Default Thailand VAT rate of 7% is used. Admin can configure custom tax rates if needed.
2. **Currency**: Default currency is Thai Baht (THB). Multi-currency support can be added in future iterations.
3. **Quotation Validity**: Default validity period is 30 days from creation date.
4. **Email Integration**: System uses existing email service from platform for sending notifications.
5. **File Storage**: Attachments use existing file storage infrastructure from platform.
6. **User Roles**: Sales module uses existing role system (Admin, User) with sales-specific permissions added.
7. **Pipeline Stages**: Default stages are New, In Progress, Review, Completed, On Hold. Admin can customize.
8. **Notification Timing**: Expiration notifications sent 3 days before; milestone notifications 1 day before.
9. **Offline Mode**: Initial release will be online-only; offline sync is a future enhancement.
10. **Reporting**: Basic dashboard provided initially; advanced reports (export, custom) are future enhancements.

## Dependencies

- **Existing Authentication System**: Uses existing user authentication and company (tenant) structure.
- **Existing File Upload System**: Leverages existing file attachment infrastructure.
- **Existing Email Service**: Uses existing email notification system for sending reminders.
- **Company Logo Storage**: PDF generation uses company logo from existing company settings.

## Out of Scope

- Invoice generation and payment tracking (separate Accounting module)
- Inventory management and stock tracking
- Advanced CRM features (lead scoring, marketing automation, email campaigns)
- Contract management and e-signatures
- Commission calculation and sales team compensation
- Customer portal for quotation acceptance
- Mobile app (web-responsive design only)
- Advanced analytics and custom report builder
