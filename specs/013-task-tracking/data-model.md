# Data Model: Task Tracking & Kanban

## Diagram (Mermaid)

```mermaid
erDiagram
    PredefinedColumn ||--o{ TaskColumn : "defaults"
    TaskBoard ||--|{ TaskColumn : "has"
    TaskBoard ||--|{ TaskItem : "contains"
    TaskColumn ||--o{ TaskItem : "contains"
    TaskItem ||--o{ TaskEvidence : "has"
    TaskItem ||--o{ TaskActivityLog : "logs"
    User ||--o{ TaskItem : "owns"
    User ||--o{ TaskDailyUpdate : "submits"

    TaskBoard {
        int Id
        int CompanyId
        string Name
    }

    TaskColumn {
        int Id
        int BoardId
        string Name
        int OrderIndex
        int WipLimit
        string SystemType "Backlog|Ready|InProgress|Blocked|Review|Done"
    }

    TaskItem {
        int Id
        int BoardId
        int ColumnId
        Guid OwnerId
        string Objective
        string DefinitionOfDone
        string EvidenceType "Link|File|Screenshot"
        string Size "S|M"
        bool IsBlocked
        string BlockerReason
        DateTime CreatedAt
    }

    TaskEvidence {
        int Id
        int TaskId
        string Type
        string Value "Url or FilePath"
        Guid UploadedBy
        DateTime UploadedAt
    }

    TaskActivityLog {
        int Id
        int TaskId
        string Action
        string Details
        Guid ActorId
        DateTime Timestamp
    }

    TaskDailyUpdate {
        int Id
        Guid UserId
        DateTime Date
        int CompanyId
        string DoneContent
        string DoingContent
        string BlockedContent
    }
```

## Entities

### 1. TaskBoard
Represents a Kanban board. For MVP, likely one default board per company or team.
- `CompanyId`: Tenant isolation.

### 2. TaskColumn
Configuration for columns.
- `SystemType`: Critical for enforcement logic (e.g., "Only Manager can move from Review to Done").
- `WipLimit`: 0 = no limit.

### 3. TaskItem (The Task)
renamed to `TaskItem` to avoid C# keyword `Task`.
- `DurationDays`: Derived from Size (S=1, M=2) for aging logic.
- `EvidenceType`: Enforced at creation.

### 4. TaskDailyUpdate
Async standup record.
- One per User per Day.

## Validation Rules

1. **WIP Limit**: Count(Tasks in Column) <= WipLimit (if WipLimit > 0).
2. **Review Gate**: specific authorization check for `SystemType == Review` -> `Done`.
3. **Evidence Required**: Cannot enter `SystemType == Review` without `TaskEvidence`.
4. **Mandatory Fields**: Objective, DoD defined at creation.
