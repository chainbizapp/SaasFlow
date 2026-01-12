# Data Model: UI Core Structure

## Entities

### User
Represents a system user belonging to a specific company.
- `id`: UUID
- `email`: String (Unique)
- `fullName`: String
- `companyId`: UUID (Foreign Key)
- `roles`: String[] (e.g., "Employee", "Manager")

### Company
Represents a tenant.
- `id`: UUID
- `name`: String
- `domain`: String (for potential sub-domain resolution)

### LeaveBalance
Summary of leave entitlement for a user.
- `id`: UUID
- `userId`: UUID
- `type`: Enum (Sick, Vacation, Personal)
- `totalDays`: Integer
- `usedDays`: Integer
- `remainingDays`: Integer (Computed)

### LeaveRequest
A request for leave.
- `id`: UUID
- `userId`: UUID
- `companyId`: UUID
- `startDate`: ISO8601 Date
- `endDate`: ISO8601 Date
- `type`: Enum (Sick, Vacation, Personal)
- `reason`: String
- `status`: Enum (Pending, Approved, Rejected)
- `createdAt`: ISO8601 DateTime

## Relationships

- **Company** 1 -- * **User**
- **User** 1 -- * **LeaveRequest**
- **User** 1 -- * **LeaveBalance**

## Tenancy Rules

- All queries for **LeaveRequest** and **LeaveBalance** MUST be scoped by the authenticated user's `companyId`.
