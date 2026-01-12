# Data Model: User Authentication & Multi-Tenant Company System

**Feature**: 003-user-auth-company  
**Date**: 2026-01-12  
**Purpose**: Define entities, relationships, and validation rules for authentication and multi-tenancy

## Entity Overview

This feature introduces two new entities and extends one existing entity:

1. **Company** (NEW) - Root entity for multi-tenancy
2. **Invitation** (NEW) - Invitation link management  
3. **User** (EXTENDED) - Add company association and authentication fields

## Entities

### 1. Company (NEW)

**Purpose**: Represents an organization using LeaveFlow. Root entity for data isolation.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| Id | int | PK, Identity | Unique company identifier |
| Name | string(200) | Required, Indexed | Company name (e.g., "Acme Corp") |
| CreatedAt | DateTime | Required, Default: UtcNow | Registration timestamp |
| IsActive | bool | Required, Default: true | Soft delete flag |

**Validation Rules**:
- Name must be 2-200 characters
- Name must be unique (case-insensitive)
- Cannot delete company with active users (referential integrity)

**Relationships**:
- **One-to-Many** with User (Company has many Users)
- **One-to-Many** with Invitation (Company has many Invitations)

**Indexes**:
- Primary key on Id (automatic)
- Unique index on Name (case-insensitive)
- Index on IsActive for active company queries

---

### 2. Invitation (NEW)

**Purpose**: Manages invitation links for new user onboarding. Enables admins to invite team members.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| Id | int | PK, Identity | Unique invitation identifier |
| Token | string(36) | Required, Unique, Indexed | GUID-based invitation token |
| CompanyId | int | Required, FK → Company | Target company for invitee |
| CreatedByUserId | int | Required, FK → User | Admin who created invitation |
| CreatedAt | DateTime | Required, Default: UtcNow | Creation timestamp |
| ExpiresAt | DateTime | Required | Expiration (CreatedAt + 7 days) |
| IsUsed | bool | Required, Default: false | Whether invitation was accepted |
| UsedByUserId | int? | Nullable, FK → User | User who accepted invitation |
| UsedAt | DateTime? | Nullable | Acceptance timestamp |

**Validation Rules**:
- Token must be valid GUID format (36 characters)
- ExpiresAt must be greater than CreatedAt
- ExpiresAt defaults to CreatedAt + 7 days
- Cannot be used if IsUsed = true
- Cannot be used if ExpiresAt < current time
- CreatedByUserId must be an admin in the target company

**Relationships**:
- **Many-to-One** with Company (Invitation belongs to Company)
- **Many-to-One** with User (CreatedBy - admin who created it)
- **Many-to-One** with User (UsedBy - user who accepted it)

**Indexes**:
- Primary key on Id (automatic)
- Unique index on Token (for fast lookups)
- Index on CompanyId (for company-scoped queries)
- Composite index on (Token, ExpiresAt, IsUsed) for validation queries

**State Transitions**:
1. **Created** → IsUsed=false, UsedByUserId=null
2. **Accepted** → IsUsed=true, UsedByUserId set, UsedAt set
3. **Expired** → No state change, validated by ExpiresAt < current time

---

### 3. User (EXTENDED)

**Purpose**: Represents an individual user account. Extended to support authentication and company association.

**New Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| Email | string(255) | Required, Unique, Indexed | Username for authentication |
| PasswordHash | string(255) | Required | BCrypt-hashed password |
| CompanyId | int | Required, FK → Company | Company association |
| Role | string(20) | Required, Default: "Employee" | "Admin" or "Employee" |

**Existing Fields** (No Changes):

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| Id | int | PK, Identity | Unique user identifier |
| Username | string(50) | Required | Display name (kept for backward compatibility) |
| FullName | string(100) | Required | User's full name |
| JobTitle | string(50) | Nullable | User's position |
| CreatedAt | DateTime | Required, Default: UtcNow | Account creation timestamp |

**Validation Rules**:
- Email must be valid format (regex validation)
- Email must be globally unique (not just within company)
- PasswordHash must not be empty (enforced by registration logic)
- Role must be either "Admin" or "Employee"
- CompanyId must reference existing Company
- First user in a company automatically gets "Admin" role
- Cannot change CompanyId after creation (data integrity)

**Relationships** (New):
- **Many-to-One** with Company (User belongs to Company)

**Relationships** (Existing):
- **One-to-Many** with LeaveBalance (User has many LeaveBalances)
- **One-to-Many** with LeaveRequest (User has many LeaveRequests)

**Indexes** (New):
- Unique index on Email (case-insensitive)
- Index on CompanyId (for company-scoped queries)

**Indexes** (Existing):
- Unique index on Username (kept for backward compatibility)

---

## Entity Relationships Diagram

```
┌─────────────────┐
│    Company      │
│─────────────────│
│ Id (PK)         │────┐
│ Name            │    │
│ CreatedAt       │    │
│ IsActive        │    │
└─────────────────┘    │
                       │ 1:N
                       │
                  ┌────┴──────────────┐
                  │                   │
                  │                   │
┌─────────────────▼──┐    ┌──────────▼────────┐
│      User          │    │    Invitation     │
│────────────────────│    │───────────────────│
│ Id (PK)            │    │ Id (PK)           │
│ Email (UQ)         │◄───│ UsedByUserId (FK) │
│ PasswordHash       │    │ Token (UQ)        │
│ CompanyId (FK)     │    │ CompanyId (FK)    │
│ Role               │───►│ CreatedByUserId   │
│ Username           │    │ CreatedAt         │
│ FullName           │    │ ExpiresAt         │
│ JobTitle           │    │ IsUsed            │
│ CreatedAt          │    │ UsedAt            │
└──────────┬─────────┘    └───────────────────┘
           │
           │ 1:N         1:N
       ┌───┴───────┬──────────┐
       │           │          │
┌──────▼───────┐ ┌▼──────────────┐
│ LeaveBalance │ │ LeaveRequest  │
│──────────────│ │───────────────│
│ UserId (FK)  │ │ UserId (FK)   │
│ ...existing  │ │ ...existing   │
└──────────────┘ └───────────────┘
```

## Migration Strategy

### Step 1: Add Company Table
- Create Company table
- Insert a default company "Default Company" for existing data

### Step 2: Update User Table
- Add Email column (nullable temporarily)
- Add PasswordHash column (nullable temporarily)
- Add CompanyId column with FK to Company (default to "Default Company")
- Add Role column (default to "Employee")
- Backfill Email from Username for existing users (@example.com)
- Backfill PasswordHash with a default hash (users must reset password)
- Make Email and PasswordHash required

### Step 3: Add Invitation Table
- Create Invitation table with all fields

### Step 4: Add Indexes
- Add all specified indexes

### Rollback Strategy
- Keep Username column for backward compatibility
- Default company allows existing data to continue working
- Users can update their email during first login

## Validation Summary

| Entity | Validation | Enforcement |
|--------|------------|-------------|
| Company | Unique name | Database constraint + API validation |
| Company | Name length 2-200 | API validation |
| Invitation | Token is GUID | API validation |
| Invitation | Not expired | API validation (query filter) |
| Invitation | Not used | API validation (query filter) |
| User | Email unique | Database constraint + API validation |
| User | Email format | API validation (regex) |
| User | Password complexity | API validation (min 8 chars, 1 uppercase, 1 number) |
| User | Role in {Admin, Employee} | API validation (enum) |

All validations follow "fail-fast" principle: validate at API boundary before database operations.
