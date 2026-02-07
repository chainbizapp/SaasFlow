# Data Model: Backend Data Services

> **Mapping**: Defines the Entity Framework Core entities and database schema.

## 1. Users Table (`Users`)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| Id | int | PK, Identity | Unique identifier |
| Username | string | Not Null, Unique, Max(50) | Login username |
| FullName | string | Not Null, Max(100) | Display name |
| JobTitle | string | Max(50) | User's role/title |
| CreatedAt | datetime | Default(UtcNow) | Audit trail |

## 2. Leave Types (`LeaveTypes` - Enum/Lookup)

*Implemented as C# Enum `LeaveType` stored as String or Int in DB.*

- Sick
- Vacation
- Personal

## 3. Leave Balances Table (`LeaveBalances`)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| Id | int | PK, Identity | Unique identifier |
| UserId | int | FK -> Users.Id | Owner of the balance |
| LeaveType | string | Not Null | Code for the leave type |
| TotalDays | int | Not Null, >= 0 | Annual allocation |
| UsedDays | int | Not Null, >= 0 | Days consumed |

## 4. Leave Requests Table (`LeaveRequests`)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| Id | int | PK, Identity | Unique identifier |
| UserId | int | FK -> Users.Id | Requester |
| StartDate | date | Not Null | Range start |
| EndDate | date | Not Null | Range end (same as Start for 1 day) |
| LeaveType | string | Not Null | Type of leave |
| Reason | string | Max(500) | User comment |
| Status | string | Not Null, Default('Pending') | Pending/Approved/Rejected |
| IsHalfDay | bool | Not Null, Default(false) | Half-day flag |
| HalfDaySession | string | Nullable, 'AM'/'PM' | Required if IsHalfDay=true |
| CreatedAt | datetime | Default(UtcNow) | Submission timestamp |

## Relationships

- **User** 1:N **LeaveBalances** (Cascade Delete)
- **User** 1:N **LeaveRequests** (Restrict Delete - keep history)
