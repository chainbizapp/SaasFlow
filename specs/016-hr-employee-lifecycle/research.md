# Phase 0: Research & Technical Decisions

## 1. Multi-tenant Data Isolation
**Decision**: Continue using `CompanyId` column on all tenant-specific entities (`Employee`, `Department`, `AuditLog`, etc.) with Global Query Filters in EF Core.
**Rationale**: This is the established pattern in the existing codebase. It ensures data isolation at the database query level, preventing accidental cross-tenant data leaks.
**Alternatives Considered**: Database-per-tenant (too complex for current scale), Schema-per-tenant (complex migrations).

## 2. Employee Entity Extension
**Decision**: Extend the existing `SaasFlow.Core.Entities.Employee` class rather than replacing it.
**Rationale**: The existing class already contains ~60% of the required fields. We will add the missing fields (Identity, split Address, Probation info) and related entities (Identity, Document, Asset).
**Changes Required**:
- Add `ThaiCitizenId`, `PassportNumber`, `PassportExpiry`, `Nationality`, `MaritalStatus`.
- Add `FirstNameEn`, `LastNameEn`, `FirstNameTh`, `LastNameTh` (separate from `FullName`).
- Add `RegisteredAddress` (current `Address` becomes `CurrentAddress`).
- Add `ProbationStatus`, `ProbationEndDate`.

## 3. Custom Fields Storage
**Decision**: Implement "Rich Custom Fields" using a hybrid approach:
- `CustomFieldDefinition`: Table to define fields per tenant (Name, Type, Options, Required).
- `EmployeeCustomValue`: Table to store values (EmployeeId, FieldId, ValueString, ValueNum, ValueDate).
**Rationale**: EAV (Entity-Attribute-Value) pattern provides strong typing potential and foreign key constraints where needed, while allowing tenants to define their own schema. It is easier to index and report on specific custom fields than a pure JSON blob in this context.
**Alternatives Considered**: JSONB column (harder to enforce constraints/types at app level without schema validation logic).

## 4. Audit Trail Implementation
**Decision**: Implement a generic `AuditLog` entity and an `AuditService`.
**Rationale**: A dedicated table `AuditLogs` allows for immutable, queryable history as required by FR-037. Using an Interceptor or Service-level logging ensures all changes are captured.
**Schema**: `Id`, `CompanyId`, `EntityName`, `EntityId`, `Action` (Create/Update/Delete), `Changes` (JSON), `PerformedByUserId`, `Timestamp`.

## 5. Document Lifecycle
**Decision**: Use `EmployeeDocument` with an added `Status` enum (Active, Expired, Superseded) and `ParentDocumentId` for versioning.
**Rationale**: Simple schema change supports the full lifecycle requirement without complex version control systems.
