# Feature Specification: Finance & Accounting Department

**Feature Branch**: `012-finance-accounting`  
**Created**: 2026-01-23  
**Status**: Draft  
**Input**: User description: "Finance and account department - MVP specification for Finance & Accounting SaaS modules including Invoicing, AR, AP, Basic GL, Reports, Approval workflows, and Multi-Company support"

---

## Overview

This specification defines an MVP Finance & Accounting module for the LeaveFlow SaaS platform. The module provides essential financial management capabilities including invoicing (Quotation → Invoice → Receipt), Accounts Receivable (AR), Accounts Payable (AP), basic General Ledger (GL), financial reports, and approval workflows. The system supports multi-company operations within a single tenant and complies with Thai tax regulations (VAT 7%, WHT 3%/5%).

---

## Clarifications

### Session 2026-01-23

- Q: How should Customer data be shared between Sales and Finance departments? → A: **Shared Customer** - Single Customer entity used by both Sales and Finance. Finance adds extra fields (credit limit, payment terms, default revenue account) to existing Sales Customer entity.
- Q: What is the preferred document numbering format? → A: **PREFIX-YYYY-NNNN** - Year only with 4-digit sequence, resets annually (e.g., `INV-2026-0001`, `RCP-2026-0001`).
- Q: How should VAT be calculated on invoices? → A: **Configurable per invoice** - User can select VAT-inclusive (prices include VAT) or VAT-exclusive (VAT added on top) when creating each invoice.
- Q: How should default GL accounts be configured? → A: **System defaults + Customer/Vendor override** - Default accounts (AR, AP, Revenue, Expense, VAT Output/Input) set at company level, with optional custom account mappings per Customer or Vendor.
- Q: Which Thai Tax Invoice format should be implemented? → A: **Both formats available** - Full Tax Invoice (ใบกำกับภาษีเต็มรูปแบบ) for B2B with all required fields: Seller/Buyer info, tax IDs, branch numbers, item details, VAT breakdown. Abbreviated Tax Invoice (ใบกำกับภาษีอย่างย่อ) for retail/B2C < 1,000 THB with simplified fields.

---

## User Roles

| Role             | Description                      | Permissions                                                                                                    |
| ---------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Owner**        | Tenant owner with full access    | All operations including company management, user role assignment, and system configuration                    |
| **FinanceAdmin** | Finance department administrator | Manage customers, vendors, chart of accounts, configure document numbering, view all reports, manage approvers |
| **Accountant**   | Day-to-day accounting operations | Create/edit invoices, record payments, enter bills, create journal entries, generate reports                   |
| **Approver**     | Approval authority               | Approve/reject invoices and payment vouchers, view documents pending approval                                  |
| **Viewer**       | Read-only access                 | View all documents and reports without modification rights                                                     |

---

## User Scenarios & Testing

### User Story 1 - Invoice Lifecycle Management (Priority: P1)

An Accountant at a small business needs to create a quotation for a customer, convert it to an invoice when accepted, apply Thai VAT (7%) and WHT deductions, and issue a receipt upon payment. The invoice must be available in both Thai and English formats for tax compliance.

**Why this priority**: Invoicing is the core revenue-generating function. Without this, the finance module cannot track sales or generate tax-compliant documents.

**Independent Test**: Can be fully tested by creating a quotation, converting to invoice, recording payment, and generating receipt. Delivers immediate value for business revenue tracking.

**Acceptance Scenarios**:

1. **Given** an authenticated Accountant, **When** they create a new quotation with line items, customer details, and pricing, **Then** the system generates a quotation with auto-incremented number (format: QT-YYYY-NNNNN) and calculates totals correctly.

2. **Given** an existing quotation, **When** the Accountant converts it to an invoice, **Then** the system creates an invoice with auto-incremented number (format: INV-YYYY-NNNNN), applies VAT 7% on taxable items, and calculates WHT deduction (3% for services, 5% for rent) if applicable.

3. **Given** an approved invoice, **When** full payment is recorded, **Then** the system generates a receipt (format: RCP-YYYY-NNNNN), updates invoice status to "Paid", and auto-generates corresponding GL journal entries.

4. **Given** an invoice, **When** the user requests a Tax Invoice, **Then** the system generates a bilingual (TH/EN) PDF document compliant with Thai Revenue Department requirements.

---

### User Story 2 - Accounts Receivable Management (Priority: P1)

A FinanceAdmin needs to maintain customer records, track outstanding invoices, monitor payment status, and generate aging reports to manage cash flow effectively.

**Why this priority**: AR management is essential for tracking revenue and cash flow. Combined with invoicing, it forms the complete revenue cycle.

**Independent Test**: Can be tested by creating customers, viewing their invoice status, recording payments, and generating AR aging report.

**Acceptance Scenarios**:

1. **Given** an authenticated FinanceAdmin, **When** they create a new customer, **Then** the system stores customer master data including name, tax ID, billing address, contact information, payment terms, and credit limit.

2. **Given** existing invoices, **When** viewing customer details, **Then** the system displays all related invoices with status (Draft, Pending Approval, Approved, Partially Paid, Paid, Overdue, Cancelled).

3. **Given** an outstanding invoice, **When** the Accountant records a partial or full payment, **Then** the system updates invoice status, records payment date and method, and auto-generates AR journal entry.

4. **Given** AR data exists, **When** the user generates an AR Aging Report, **Then** the report shows amounts categorized by aging buckets (Current, 1-30 days, 31-60 days, 61-90 days, >90 days) for each customer.

---

### User Story 3 - Accounts Payable Management (Priority: P2)

An Accountant needs to manage vendor relationships, record incoming bills, track payment obligations, process payment vouchers with WHT tracking, and monitor AP aging for cash flow planning.

**Why this priority**: AP management is crucial for expense tracking but depends on vendor setup. Slightly lower priority than AR as revenue typically precedes expenses in business operations.

**Independent Test**: Can be tested by creating vendors, entering bills, creating payment vouchers, and generating AP aging report.

**Acceptance Scenarios**:

1. **Given** an authenticated FinanceAdmin, **When** they create a new vendor, **Then** the system stores vendor master data including name, tax ID, WHT type (3% services / 5% rent / none), banking details, and payment terms.

2. **Given** an authenticated Accountant, **When** they enter a bill, **Then** the system creates a bill record with auto-incremented number (format: BILL-YYYY-NNNNN), calculates applicable WHT deduction, and updates AP balance.

3. **Given** an approved bill, **When** the Accountant creates a payment voucher, **Then** the system generates a voucher (format: PV-YYYY-NNNNN), calculates net payment (bill amount minus WHT), and tracks WHT amount for remittance reporting.

4. **Given** AP data exists, **When** the user generates an AP Aging Report, **Then** the report shows amounts categorized by aging buckets for each vendor.

---

### User Story 4 - Basic General Ledger (Priority: P2)

An Accountant needs to maintain a chart of accounts, create manual journal entries for adjustments, view auto-generated entries from invoices/payments, generate trial balance, and perform period close operations.

**Why this priority**: GL provides the foundation for financial reporting but can function with minimal entries initially. Required for trial balance and period close.

**Independent Test**: Can be tested by setting up chart of accounts, creating manual journal entries, and generating trial balance report.

**Acceptance Scenarios**:

1. **Given** an authenticated FinanceAdmin, **When** they access the chart of accounts, **Then** they can view, add, edit, and deactivate accounts organized by type (Asset, Liability, Equity, Revenue, Expense).

2. **Given** an authenticated Accountant, **When** they create a manual journal entry, **Then** the system requires balanced debits and credits, assigns an auto-incremented number (format: JE-YYYY-NNNNN), and records the entry with date and description.

3. **Given** transactions have occurred, **When** an invoice is approved or payment recorded, **Then** the system auto-generates corresponding journal entries (AR/Revenue for invoices, Cash/AR for payments, AP/Expense for bills, Cash/AP for payment vouchers).

4. **Given** journal entries exist, **When** the user generates a Trial Balance, **Then** the report displays all accounts with debit and credit balances for the selected period, with totals that must balance.

5. **Given** a period is ready to close, **When** the FinanceAdmin performs period close, **Then** the system prevents new transactions in the closed period and marks it as closed.

---

### User Story 5 - Financial Reports (Priority: P2)

A FinanceAdmin needs to generate key financial reports to analyze business performance, monitor receivables/payables, and ensure accounting accuracy.

**Why this priority**: Reports provide visibility into financial health but depend on transactional data from other modules.

**Independent Test**: Can be tested by generating each report type with sample data and verifying calculations.

**Acceptance Scenarios**:

1. **Given** invoice data exists, **When** the user generates a Sales by Period report, **Then** the report displays total invoiced amounts grouped by day/week/month with comparison to previous period.

2. **Given** AR data exists, **When** the user generates an AR Aging Report, **Then** the report shows customer-wise outstanding amounts in aging buckets with totals and percentages.

3. **Given** AP data exists, **When** the user generates an AP Aging Report, **Then** the report shows vendor-wise outstanding amounts in aging buckets with totals and percentages.

4. **Given** GL entries exist, **When** the user generates a Trial Balance, **Then** the report shows all account balances with debit/credit columns that balance to zero variance.

---

### User Story 6 - Approval Workflow (Priority: P3)

An Approver needs to review, approve, or reject invoices and payment vouchers with a complete audit trail. The system enforces 1-level approval before documents can be finalized.

**Why this priority**: Approval workflow adds control but basic operations can function without it initially using auto-approval for MVP testing.

**Independent Test**: Can be tested by submitting an invoice for approval, approving/rejecting it, and verifying status changes and audit trail.

**Acceptance Scenarios**:

1. **Given** an invoice/payment voucher is created, **When** the Accountant submits it for approval, **Then** the document status changes to "Pending Approval" and designated Approvers are notified.

2. **Given** a document is pending approval, **When** an Approver approves it, **Then** the status changes to "Approved", the approver's identity and timestamp are recorded, and the document can proceed (invoice becomes issuable, payment voucher becomes payable).

3. **Given** a document is pending approval, **When** an Approver rejects it, **Then** the status changes to "Rejected", rejection reason is required, and the Accountant is notified for correction.

4. **Given** any status change occurs, **When** viewing document history, **Then** the audit trail shows all status changes with user, timestamp, and any comments.

---

### User Story 7 - Multi-Company Management (Priority: P3)

An Owner needs to manage multiple companies within their tenant, switching between company contexts while maintaining separate financial records and document sequences for each.

**Why this priority**: Multi-company is a tenant-level feature that extends the single-company model. Core features should work for single company first.

**Independent Test**: Can be tested by creating multiple companies, switching context, and verifying data isolation between companies.

**Acceptance Scenarios**:

1. **Given** an authenticated Owner, **When** they access company settings, **Then** they can view the list of companies in their tenant and add new companies.

2. **Given** multiple companies exist, **When** a user selects a different company from the company switcher, **Then** the system context switches and all subsequent operations and data views reflect the selected company.

3. **Given** a user is working in Company A, **When** they create an invoice, **Then** the invoice numbering sequence is specific to Company A and separate from other companies.

4. **Given** users exist in the tenant, **When** the Owner manages company access, **Then** they can assign users to specific companies with their respective roles per company.

---

### Edge Cases

- What happens when an invoice is partially paid? → System tracks remaining balance, status becomes "Partially Paid", and allows multiple payment records until fully paid.
- How does the system handle currency? → MVP supports single currency (THB) per company. Multi-currency is out of scope.
- What happens when trying to edit an approved document? → System prevents editing; user must cancel and create new document with audit trail.
- How are deleted/cancelled documents handled? → Documents are soft-deleted with "Cancelled" status; numbering sequence continues (no reuse).
- What happens during period close if unposted entries exist? → System warns user and requires resolution before close.
- How does WHT work for mixed-type invoices? → Each line item can have its own WHT rate; system calculates total WHT from individual items.
- What if an Approver is unavailable? → FinanceAdmin can reassign pending items to another Approver.

---

## Requirements

### Functional Requirements - Invoicing Module

- **FR-INV-001**: System MUST support creation of Quotations with customer selection, line items (description, quantity, unit price), and automatic total calculation.
- **FR-INV-002**: System MUST allow conversion of approved Quotation to Invoice with one click, preserving all line item details.
- **FR-INV-003**: System MUST calculate and display VAT at 7% for taxable items on invoices, with user-selectable VAT mode (inclusive or exclusive) per invoice.
- **FR-INV-004**: System MUST calculate Withholding Tax (WHT) at configurable rates (3% for services, 5% for rent) when applicable.
- **FR-INV-005**: System MUST generate Tax Invoice documents in both Thai and English formats compliant with Thai Revenue Department requirements, supporting both Full Tax Invoice (ใบกำกับภาษีเต็มรูปแบบ) and Abbreviated Tax Invoice (ใบกำกับภาษีอย่างย่อ).
- **FR-INV-006**: System MUST auto-generate sequential document numbers per document type per company following format: PREFIX-YYYY-NNNN (4-digit year, 4-digit sequence, resets annually).
- **FR-INV-007**: System MUST generate Receipt documents upon payment recording.
- **FR-INV-008**: System MUST support document status workflow: Draft → Pending Approval → Approved → Issued → Partially Paid → Paid / Cancelled.

### Functional Requirements - Accounts Receivable

- **FR-AR-001**: System MUST extend the shared Sales Customer entity with Finance-specific fields: payment terms (days), credit limit, and default revenue GL account. Customer master data (name, tax ID, addresses, contacts) is managed in Sales module.
- **FR-AR-002**: System MUST track invoice status including: Draft, Pending Approval, Approved, Partially Paid, Paid, Overdue, Cancelled.
- **FR-AR-003**: System MUST allow recording of customer payments against specific invoices with payment date, amount, and method.
- **FR-AR-004**: System MUST automatically mark invoices as "Overdue" when payment due date passes.
- **FR-AR-005**: System MUST calculate and display AR aging in standard buckets: Current, 1-30, 31-60, 61-90, >90 days.

### Functional Requirements - Accounts Payable

- **FR-AP-001**: System MUST maintain Vendor Master records including: company name, tax ID, WHT type, bank account details, payment terms, and contact information.
- **FR-AP-002**: System MUST support bill entry with vendor selection, bill date, due date, line items, and automatic WHT calculation based on vendor WHT type.
- **FR-AP-003**: System MUST generate Payment Vouchers for bill payments, calculating net payment after WHT deduction.
- **FR-AP-004**: System MUST track WHT amounts per payment for monthly/quarterly remittance reporting.
- **FR-AP-005**: System MUST calculate and display AP aging in standard buckets: Current, 1-30, 31-60, 61-90, >90 days.

### Functional Requirements - General Ledger

- **FR-GL-001**: System MUST provide a configurable Chart of Accounts with account types: Asset, Liability, Equity, Revenue, Expense.
- **FR-GL-002**: System MUST support manual journal entry creation with enforced debit/credit balance.
- **FR-GL-003**: System MUST auto-generate journal entries when invoices are approved and payments are recorded, using company default accounts with optional Customer/Vendor-specific overrides.
- **FR-GL-004**: System MUST generate Trial Balance report showing all account balances for a selected period.
- **FR-GL-005**: System MUST support accounting period close, preventing new transactions in closed periods.
- **FR-GL-006**: System MUST allow FinanceAdmin to reopen closed periods with audit trail.
- **FR-GL-007**: System MUST allow configuration of default GL accounts per company (AR, AP, Revenue, Expense, VAT Output, VAT Input, WHT Payable).

### Functional Requirements - Reports

- **FR-RPT-001**: System MUST generate Sales by Period report with date range filter and period grouping (daily/weekly/monthly).
- **FR-RPT-002**: System MUST generate AR Aging Report showing customer-wise outstanding by aging bucket.
- **FR-RPT-003**: System MUST generate AP Aging Report showing vendor-wise outstanding by aging bucket.
- **FR-RPT-004**: System MUST generate Trial Balance report for selected accounting period.
- **FR-RPT-005**: System MUST support report export to Excel (XLSX) and PDF formats.

### Functional Requirements - Approval Workflow

- **FR-APR-001**: System MUST enforce 1-level approval for Invoices before they can be issued.
- **FR-APR-002**: System MUST enforce 1-level approval for Payment Vouchers before payment can be processed.
- **FR-APR-003**: System MUST notify designated Approvers when documents require their approval.
- **FR-APR-004**: System MUST require rejection reason when Approver rejects a document.
- **FR-APR-005**: System MUST maintain complete audit trail: user, action, timestamp, and comments for all document status changes.

### Functional Requirements - Multi-Company

- **FR-MC-001**: System MUST support multiple companies per tenant with separate financial data and configurations.
- **FR-MC-002**: System MUST provide company switcher UI for users with access to multiple companies.
- **FR-MC-003**: System MUST maintain separate document numbering sequences per company.
- **FR-MC-004**: System MUST allow Owner to assign users to companies with company-specific roles.
- **FR-MC-005**: System MUST isolate all financial data (customers, vendors, invoices, etc.) by company.

### Functional Requirements - Security & Access

- **FR-SEC-001**: System MUST enforce role-based access control per the defined user roles (Owner, FinanceAdmin, Accountant, Approver, Viewer).
- **FR-SEC-002**: System MUST restrict data access based on user's assigned companies.
- **FR-SEC-003**: System MUST log all financial document creation, modification, and approval actions.

---

### Key Entities

- **Company**: Represents a legal entity within a tenant. Key attributes: name, tax ID, address, base currency (THB), fiscal year settings, document number prefixes, default GL account mappings (AR, AP, Revenue, Expense, VAT Output, VAT Input, WHT Payable).

- **Customer**: Shared entity with Sales module, extended for Finance. Base attributes managed by Sales (name, tax ID, addresses, contacts). Finance-specific attributes: payment terms (days), credit limit, default revenue GL account. Foreign key links to Sales Customer entity.

- **Vendor**: AP master record for payments. Key attributes: name, tax ID, WHT type (none/3%/5%), bank details, payment terms, default expense GL account.

- **Quotation**: Sales quote before conversion to invoice. Key attributes: number, customer, date, validity period, line items, totals, status.

- **Invoice**: Revenue document for customer billing. Key attributes: number, customer, dates, line items, VAT amount, WHT amount, status, related quotation, approval info.

- **Receipt**: Payment confirmation document. Key attributes: number, related invoice(s), payment date, amount, payment method.

- **Bill**: AP document for vendor payables. Key attributes: number, vendor, dates, line items, WHT calculation, status, approval info.

- **PaymentVoucher**: AP payment authorization. Key attributes: number, vendor, related bill(s), gross amount, WHT amount, net payment, payment date, status.

- **Account**: Chart of accounts entry. Key attributes: code, name, type (Asset/Liability/Equity/Revenue/Expense), parent account, active status.

- **JournalEntry**: GL transaction record. Key attributes: number, date, description, source document reference, line items (account, debit, credit), status.

- **ApprovalLog**: Audit trail for approvals. Key attributes: document type, document ID, action, user, timestamp, comments.

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: Accountants can create a complete quotation-to-receipt cycle in under 10 minutes for a typical 5-line-item invoice.

- **SC-002**: System generates tax-compliant Thai/English Tax Invoice PDF with correct VAT and WHT calculations with 100% accuracy.

- **SC-003**: AR and AP aging reports accurately categorize 100% of outstanding amounts into correct aging buckets.

- **SC-004**: Trial Balance report shows zero variance (debits equal credits) for all generated and manual journal entries.

- **SC-005**: Document approval workflow completes within 24 hours for 90% of submitted documents (measured from submission to approval/rejection).

- **SC-006**: Users can switch between companies and view company-specific data within 2 seconds.

- **SC-007**: All financial documents maintain complete audit trail with 100% of status changes logged with user and timestamp.

- **SC-008**: 95% of target users successfully complete their primary financial task (create invoice, record payment, generate report) on first attempt.

- **SC-009**: System supports minimum 3 companies per tenant with complete data isolation.

- **SC-010**: Reports (Sales, AR Aging, AP Aging, Trial Balance) generate within 5 seconds for datasets up to 10,000 transactions.

---

## Assumptions

1. **Currency**: MVP supports Thai Baht (THB) only. Multi-currency support is out of scope.
2. **Language**: Document templates support Thai and English. UI is English with localization out of scope for MVP.
3. **Tax Rates**: VAT at 7% and WHT at 3%/5% are configurable per company but defaulted to Thai rates.
4. **Integration**: No external system integration (banking, e-invoicing) in MVP. All data entry is manual.
5. **Fiscal Year**: Supports standard calendar year (Jan-Dec) and Thai fiscal year (Oct-Sep) configurations.
6. **Document Storage**: Documents (PDF) stored within platform. External document management integration is out of scope.
7. **Notifications**: Email notifications for approvals. SMS/Push notifications out of scope.
8. **Authentication**: Uses existing LeaveFlow authentication system and tenant structure.

---

## Out of Scope (Future Phases)

- Multi-currency support and exchange rate management
- Bank reconciliation and automatic payment matching
- Fixed asset management
- Budget planning and variance analysis
- Advanced financial statements (P&L, Balance Sheet, Cash Flow)
- E-invoicing integration with Thai Revenue Department
- Recurring invoices and automatic billing
- Inventory and cost of goods sold (COGS) tracking
- Payroll integration
- Tax filing and submission
