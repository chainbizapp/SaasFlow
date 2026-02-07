# Data Model: HR Employee Lifecycle

## Enums

```csharp
public enum EmployeeStatus
{
    Onboarding,
    Probation,
    Active,
    Suspended,
    Resigned,
    Terminated
}

public enum DocumentLifecycleStatus
{
    Active,
    Expired,
    Superseded
}

public enum CustomFieldType
{
    Text,
    Number,
    Date,
    Boolean,
    Dropdown,
    File,
    EntityRef
}

public enum AssetStatus
{
    Assigned,
    Returned,
    Lost,
    Damaged
}
```

## Entities

### Employee (Extension)
*Extends existing SaasFlow.Core.Entities.Employee*

| Field             | Type      | Required | Description                     |
| ----------------- | --------- | -------- | ------------------------------- |
| FirstNameEn       | string    | Yes      | First Name (English)            |
| LastNameEn        | string    | Yes      | Last Name (English)             |
| FirstNameTh       | string    | No       | First Name (Thai)               |
| LastNameTh        | string    | No       | Last Name (Thai)                |
| ThaiCitizenId     | string    | No       | 13-digit ID (Thai only)         |
| PassportNumber    | string    | No       | Passport No (Non-Thai)          |
| PassportExpiry    | DateTime? | No       |                                 |
| Nationality       | string    | Yes      | ISO Country Code                |
| MaritalStatus     | string    | Yes      | Single/Married/Divorced/Widowed |
| RegisteredAddress | string    | No       | Official house reg address      |
| CurrentAddress    | string    | No       | Actual living place             |
| ProbationEndDate  | DateTime? | No       |                                 |
| ProbationStatus   | string    | No       | Passed/Extended/Failed          |
| LastWorkingDay    | DateTime? | No       | For offboarding                 |
| ResignationDate   | DateTime? | No       | Date resignation submitted      |
| ReasonForLeaving  | string    | No       |                                 |

### EmployeeDocument (Update)
*Updates existing SaasFlow.Core.Entities.EmployeeDocument*

| Field            | Type      | Required | Description                 |
| ---------------- | --------- | -------- | --------------------------- |
| LifecycleStatus  | Enum      | Yes      | Active/Expired/Superseded   |
| ParentDocumentId | int?      | No       | For versioning (supersedes) |
| VerifiedAt       | DateTime? | No       | Verification timestamp      |

### AssetAssignment (New)

| Field             | Type      | Required | Description            |
| ----------------- | --------- | -------- | ---------------------- |
| Id                | int       | Yes      | PK                     |
| CompanyId         | int       | Yes      | Tenant isolation       |
| EmployeeId        | int       | Yes      | Assignee               |
| AssetName         | string    | Yes      | Laptop, Keycard, etc.  |
| SerialNumber      | string    | No       | Unique identifier      |
| AssignedDate      | DateTime  | Yes      |                        |
| ReturnDate        | DateTime? | No       |                        |
| Status            | Enum      | Yes      | Assigned/Returned/Lost |
| ReturnedCondition | string    | No       | Notes on return        |

### OnboardingChecklist (New)

| Field      | Type   | Required | Description       |
| ---------- | ------ | -------- | ----------------- |
| Id         | int    | Yes      | PK                |
| CompanyId  | int    | Yes      | Tenant isolation  |
| EmployeeId | int    | Yes      | Target employee   |
| Title      | string | Yes      | Checklist name    |
| Status     | string | Yes      | Pending/Completed |
| Progress   | float  | Yes      | % complete        |

### ChecklistItem (New)

| Field             | Type      | Required | Description           |
| ----------------- | --------- | -------- | --------------------- |
| Id                | int       | Yes      | PK                    |
| ChecklistId       | int       | Yes      | Parent checklist      |
| Description       | string    | Yes      | Task description      |
| IsCompleted       | bool      | Yes      |                       |
| CompletedAt       | DateTime? | No       |                       |
| CompletedByUserId | int?      | No       |                       |
| DependencyType    | string?   | No       | Asset/Access/Document |

### CustomFieldDefinition (New)

| Field        | Type    | Required | Description               |
| ------------ | ------- | -------- | ------------------------- |
| Id           | int     | Yes      | PK                        |
| CompanyId    | int     | Yes      | Tenant isolation          |
| Name         | string  | Yes      | Field Label               |
| Key          | string  | Yes      | Internal Key              |
| FieldType    | Enum    | Yes      | Text/Number/Date...       |
| Options      | string? | No       | JSON for dropdown options |
| IsRequired   | bool    | Yes      |                           |
| TargetEntity | string  | Yes      | "Employee" (extensible)   |

### EmployeeCustomValue (New)

| Field         | Type      | Required | Description |
| ------------- | --------- | -------- | ----------- |
| Id            | int       | Yes      | PK          |
| EmployeeId    | int       | Yes      | FK          |
| CustomFieldId | int       | Yes      | FK          |
| ValueText     | string?   | No       |             |
| ValueNumber   | decimal?  | No       |             |
| ValueDate     | DateTime? | No       |             |

### AuditLog (New)

| Field             | Type     | Required | Description          |
| ----------------- | -------- | -------- | -------------------- |
| Id                | int      | Yes      | PK                   |
| CompanyId         | int      | Yes      | Tenant isolation     |
| EntityName        | string   | Yes      | Table name           |
| EntityId          | string   | Yes      | Record PK            |
| Action            | string   | Yes      | Create/Update/Delete |
| Changes           | JSON     | Yes      | Old/New values       |
| PerformedByUserId | int      | Yes      |                      |
| Timestamp         | DateTime | Yes      | UTC                  |
