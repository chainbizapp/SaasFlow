# Research: Employee CV & PDF Generation

**Feature**: Employee CV PDF Generation (`014-employee-cv-pdf`)
**Date**: 2026-01-30

## Technical Context & Decisions

### 1. PDF Generation Library
- **Decision**: Use **QuestPDF**.
- **Rationale**:
  - Already active in the project (used in `011-sales-department` for Quotation PDF).
  - Strongly typed C# library (Constitution aligned).
  - Excellent layout control for professional designs (headers, columns).
  - No HTML-to-PDF quirks.
- **Alternatives Considered**:
  - `iText7`/`iTextSharp`: Licensing complexity (AGPL).
  - `HtmlRenderer`: Often poor CSS support for complex layouts.

### 2. Frontend Rich Text Support
- **Decision**: Use standard **Textarea** with auto-grow for MVP.
- **Rationale**:
  - No existing rich text dependency (Quill, TinyMCE) in `package.json`.
  - Adding a heavy dependency for just "Project Details" violates "Clean Architecture" simplicity for MVP.
  - Can upgrade to Markdown or HTML editor later if "Rich Text" becomes a blocker.
- **Impact**: "Rich text" requirement in spec will be interpreted as "Multi-line text" with preserved whitespace/bullets in PDF.

### 3. Data Structure Storage
- **Decision**: Relational Tables (PostgreSQL).
- **Rationale**:
  - `EmployeeCV` = 1:1 with `Employee` (or `User`).
  - `CVExperience`, `CVEducation`, etc. = 1:N relations.
  - Consistent with existing Entity Framework Core usage.
  - Allows easy querying/filtering by Skill later (e.g., "Find all with Angular").

## Constitution Compliance

- **User-Centric**: PDF generation happens on backend; Frontend provides immediate preview/download.
- **Modern Stack**: .NET 10 + Angular + Postgres.
- **Clean Architecture**: PDF logic in Infrastructure/Core services, not Controllers.
- **Security**: Role-Based Access strictly enforced (Employee edits own, HR edits all).

## Unknowns Resolved
- **Skill Storage**: Free-text tags (verified in Spec Clarification).
- **Access Control**: Role-based (verified in Spec Clarification).
