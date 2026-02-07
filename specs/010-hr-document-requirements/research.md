# Research: HR Document Requirements

## Design Decisions

### 1. Data Model Structure

**Decision**: Create a dedicated `DocumentRequirement` entity.
**Rationale**: Allows independent management of requirements without hardcoding types. Configuring "Mandatory" and "Stage" metadata requires a dedicated table.
**Alternatives Considered**: 
- **Hardcoding types**: inflexible, requires code changes to add new document types.
- **Using Dictionary tables**: Too generic, simpler to have a specific domain entity.

### 2. Template Storage

**Decision**: Store templates on the local file system (consistent with `EmployeeDocument` storage) and reference the path in `DocumentRequirement`.
**Rationale**: Simple, consistent with existing file handling implementation.
**Implications**: Need to ensure file naming collisions are handled and paths are secure.

### 3. API Design

**Decision**: New `DocumentRequirementsController` for CRUD operations on definitions.
**Decision**: Update `EmployeeDocuments` handling to link to `DocumentRequirementId` (FK).
**Rationale**: Separation of concerns. Requirements management is a distinct administrative task from employee document management.

### 4. Frontend Integration

**Decision**: 
- New `HR Settings` module/component for managing requirements.
- Update `EmployeeForm` (Onboarding) to fetch `Onboarding` requirements and render upload fields dynamically.
- Update `EmployeeOffboard` (Offboarding) to fetch `Offboarding` requirements.
**Rationale**: Centralized management, dynamic execution.

## Unknowns & Clarifications

- **Existing File Service**: I know `EmployeeService` handles uploads. I may need to extract file handling to a shared `FileService` or `DocumentService` if not already present, to reuse for templates. *Check: `EmployeeService.UploadDocument` logic.*
