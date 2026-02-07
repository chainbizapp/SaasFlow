# API Contracts: HR Employee Lifecycle

## Employee Management

### POST /api/hr/employees
Creates a new employee record with comprehensive data.
**Request**: `CreateEmployeeRequest` (Data Domains 1-4)
**Response**: `EmployeeDto`

### GET /api/hr/employees/{id}
Retrieves full employee profile including lifecycle status.
**Response**: `EmployeeDetailDto`

### PUT /api/hr/employees/{id}
Updates employee master data. Changes are audit-logged.
**Request**: `UpdateEmployeeRequest`
**Response**: `EmployeeDto`

### POST /api/hr/employees/{id}/transition
Transitions employee lifecycle status (e.g., Probation -> Active).
**Request**: `TransitionStatusRequest` { NewStatus, EffectiveDate, Reason }
**Response**: `EmployeeDto`

## Asset Management

### POST /api/hr/employees/{id}/assets
Assigns an asset to an employee.
**Request**: `AssignAssetRequest` { AssetName, SerialNumber, AssignedDate }
**Response**: `AssetAssignmentDto`

### PUT /api/hr/employees/{id}/assets/{assetId}/return
Records asset return during offboarding.
**Request**: `ReturnAssetRequest` { ReturnDate, Condition }
**Response**: `AssetAssignmentDto`

## Checklist Management

### GET /api/hr/employees/{id}/onboarding
Retrieves onboarding checklist and status.
**Response**: `ChecklistDto`

### PUT /api/hr/checklists/{checklistId}/items/{itemId}
Updates checklist item status.
**Request**: `UpdateChecklistItemRequest` { IsCompleted }
**Response**: `ChecklistItemDto`

## Custom Fields

### GET /api/settings/custom-fields
Retrieves custom field definitions for the tenant.
**Response**: `List<CustomFieldDefinitionDto>`

### POST /api/settings/custom-fields
Creates a new custom field.
**Request**: `CreateCustomFieldRequest`
**Response**: `CustomFieldDefinitionDto`

## Audit

### GET /api/audit/logs
Retrieves audit logs with filtering.
**Query**: EntityId, EntityName, DateRange, UserId
**Response**: `PagedResult<AuditLogDto>`
