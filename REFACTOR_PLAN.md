# SaaS-Ready Modular Monolith Refactoring Plan

## 1. Architecture Overview

We will transition from a Layered Monolith to a **Modular Monolith** architecture. This ensures logical separation of duties (Identity vs. Leave Management) while keeping deployment simple (single artifact).

### New Backend Folder Structure

```text
src/
├── BuildingBlocks/                 # Shared Kernel
│   ├── BuildingBlocks.Core/        # Abstractions (ITenantContext, IAggregateRoot)
│   └── BuildingBlocks.Infrastructure/ # Common implementations (EF Core, Email, JWT)
├── Modules/
│   ├── Identity/                   # Identity Module (Tenants, Users, Auth)
│   │   ├── Identity.Api/           # Controllers & Contracts
│   │   ├── Identity.Core/          # Entities & Domain Logic
│   │   └── Identity.Infrastructure/# EF Context & Repositories
│   └── Leave/                      # Leave Management Module
│       ├── Leave.Api/
│       ├── Leave.Core/
│       └── Leave.Infrastructure/
└── LeaveFlow.Api/                  # Host Application (Shell)
    ├── appsettings.json
    └── Program.cs
```

### New Frontend Folder Structure (Angular Standalone + Feature Shells)

```text
src/app/
├── core/                           # Singleton services, interceptors, guards
│   ├── auth/                       # Auth State & Logic
│   ├── tenant/                     # Tenant Resolution Logic
│   └── feature-flags/              # Feature Flag Service
├── features/
│   ├── identity/                   # Lazy-loaded Identity Feature
│   │   ├── identity.routes.ts
│   │   ├── login/
│   │   └── register/
│   └── leave/                      # Lazy-loaded Leave Feature
│       ├── leave.routes.ts
│       ├── dashboard/
│       └── request/
├── shared/                         # UI Components (Buttons, Inputs)
└── app.routes.ts                   # Main Routing Shell
```

---

## 2. Database Schema & Multi-Tenancy

### Multi-Tenancy Strategy
We will use **Column-based Multi-tenancy** with a Discriminator (`TenantId`). Use `GUID` or `Int` (User uses Int `CompanyId` currently). We will standardize on `TenantId` (referencing `CompanyId`).

### Key Schema Changes
1.  **Identity Module**:
    *   `Tenants` (Renamed from `Company` or aliased).
    *   `Users`: Add `RefreshToken`, `RefreshTokenExpiry`.
2.  **Leave Module**:
    *   `LeaveRequests`: Add `TenantId` (FK to Tenant). **CRITICAL** for isolation.
    *   `LeaveBalances`: Add `TenantId`.
    *   `LeaveTypes`: Add `TenantId`.

### Schema SQL Preview

```sql
-- Identity Schema
CREATE TABLE "Identity"."Tenants" (
    "Id" INT PRIMARY KEY,
    "Name" NVARCHAR(200) NOT NULL,
    ...
);

CREATE TABLE "Identity"."Users" (
    "Id" INT PRIMARY KEY,
    "TenantId" INT NOT NULL, -- Logical link to Tenants
    "RefreshToken" NVARCHAR(500) NULL,
    "RefreshTokenExpiry" DATETIMEOFFSET NULL,
    ...
);

-- Leave Schema
CREATE TABLE "Leave"."LeaveRequests" (
    "Id" INT PRIMARY KEY,
    "TenantId" INT NOT NULL, -- Enforced Isolation
    "UserId" INT NOT NULL,
    ...
);
```

---

## 3. Implementation Details (Sample Code)

### A. Tenant Context (BuildingBlocks.Core)

```csharp
public interface ITenantContext
{
    int? TenantId { get; }
    bool IsRootTenant { get; } // For super admin
}

// Implementation attempts to read 'X-Tenant-Id' header or User Claims
```

### B. Enforcing Isolation (BuildingBlocks.Infrastructure)

```csharp
public abstract class BaseDbContext<TContext> : DbContext where TContext : DbContext
{
    private readonly ITenantContext _tenantContext;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Auto-apply Query Filter for all IMultiTenant entities
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(IMultiTenant).IsAssignableFrom(entity.ClrType))
            {
                var method = typeof(BaseDbContext<TContext>)
                    .GetMethod(nameof(ConfigureGlobalFilters), BindingFlags.NonPublic | BindingFlags.Instance)
                    ?.MakeGenericMethod(entity.ClrType);
                    
                method?.Invoke(this, new object[] { modelBuilder });
            }
        }
    }

    protected void ConfigureGlobalFilters<TEntity>(ModelBuilder builder) where TEntity : class, IMultiTenant
    {
        builder.Entity<TEntity>().HasQueryFilter(e => e.TenantId == _tenantContext.TenantId);
    }
}
```

### C. JWT + Refresh Token

**Update `User` entity**:
```csharp
public string? RefreshToken { get; set; }
public DateTime? RefreshTokenExpiryTime { get; set; }
```

**AuthService Login**:
```csharp
public async Task<LoginResponse> LoginAsync(LoginRequest request)
{
    var user = await _userManager.FindByEmailAsync(request.Email);
    // ... validate password ...
    
    var accessToken = _jwtService.GenerateAccessToken(user);
    var refreshToken = _jwtService.GenerateRefreshToken();
    
    user.RefreshToken = refreshToken;
    user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
    await _unitOfWork.SaveChangesAsync();
    
    return new LoginResponse(accessToken, refreshToken);
}
```

### D. Angular Feature Flags + Shell

`src/app/core/feature-flags/feature-flags.service.ts`:
```typescript
@Injectable({ providedIn: 'root' })
export class FeatureFlagService {
  private flags = {
    'new-leave-ui': true,
    'reports-beta': false
  };

  isEnabled(feature: string): boolean {
    return this.flags[feature] ?? false;
  }
}
```

---

## 4. Refactoring Migration Plan

1.  **Preparation**:
    *   Create `BuildingBlocks` projects (Core/Infra).
    *   Move common interfaces (`IEntity`, `IRepository`) to `BuildingBlocks`.
2.  **Identity Extraction**:
    *   Create `Modules/Identity`.
    *   Move `User`, `Company` (Rename to `Tenant`), `Invitation` to `Identity.Core`.
    *   Move `AuthService` to `Identity.Infrastructure`.
    *   Update DB Context to only include Identity tables (or use Schema separation in same DB).
3.  **Leave Extraction**:
    *   Create `Modules/Leave`.
    *   Move `LeaveRequest`, etc. to `Leave.Core`.
    *   Add `TenantId` property to all Leave entities.
    *   Update `LeaveDbContext` to include `TenantId` query filters.
4.  **Wiring Up**:
    *   Update `LeaveFlow.Api/Program.cs` to register modules:
        *   `builder.Services.AddIdentityModule(Configuration);`
        *   `builder.Services.AddLeaveModule(Configuration);`
5.  **Database Migration**:
    *   Generate migration `AddTenantIdToLeaveTables`.
    *   Script: `UPDATE LeaveRequests SET TenantId = (SELECT CompanyId FROM Users WHERE Id = LeaveRequests.UserId)`.
    *   Apply Global Query Filters.
