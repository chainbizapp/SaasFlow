-- Migration: 001_initial_tenancy
-- Description: Transition from Company-based to Tenant-based architecture with ID backfilling.

BEGIN TRANSACTION;

-- 1. Rename Company to Tenants (or create new and copy)
-- Assuming we want to keep data safe, we rename.
EXEC sp_rename 'Companies', 'Tenants';

-- 2. Add RefreshToken columns to Users
ALTER TABLE Users ADD RefreshToken NVARCHAR(500) NULL;
ALTER TABLE Users ADD RefreshTokenExpiryTime DATETIMEOFFSET NULL;

-- 3. Add TenantId to Leave Tables
ALTER TABLE LeaveRequests ADD TenantId INT NULL; -- Nullable first to populate
ALTER TABLE LeaveBalances ADD TenantId INT NULL;
ALTER TABLE LeaveTypes ADD TenantId INT NULL;

-- 4. Backfill TenantId from User's CompanyId (now TenantId)
-- For LeaveRequests
UPDATE lr
SET lr.TenantId = u.CompanyId
FROM LeaveRequests lr
INNER JOIN Users u ON lr.UserId = u.Id;

-- For LeaveBalances
UPDATE lb
SET lb.TenantId = u.CompanyId
FROM LeaveBalances lb
INNER JOIN Users u ON lb.UserId = u.Id;

-- For LeaveTypes (This is trickier if LeaveTypes are global or per company. 
-- In the original code, LeaveTypes had CompanyId foreign key. We just rename/map it.)
-- Original: public int CompanyId { get; set; }
-- So we can just rename the column if it exists, or populate TenantId from it.
UPDATE lt
SET lt.TenantId = lt.CompanyId
FROM LeaveTypes lt;

-- 5. Enforce Non-Null
ALTER TABLE LeaveRequests ALTER COLUMN TenantId INT NOT NULL;
ALTER TABLE LeaveBalances ALTER COLUMN TenantId INT NOT NULL;
ALTER TABLE LeaveTypes ALTER COLUMN TenantId INT NOT NULL;

-- 6. Indices for Performance & Isolation
CREATE INDEX IX_LeaveRequests_TenantId ON LeaveRequests(TenantId);
CREATE INDEX IX_LeaveBalances_TenantId ON LeaveBalances(TenantId);

COMMIT;
