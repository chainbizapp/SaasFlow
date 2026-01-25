# Quickstart: Sales Department Module

**Feature**: 011-sales-department  
**Date**: 2026-01-22  
**Status**: Ready for Development

## Prerequisites

- Node.js 18+ and npm
- .NET 10 SDK
- PostgreSQL 15+
- Git

## Development Setup

### 1. Clone and Switch to Feature Branch

```bash
cd /Users/bis-chain/Projects/BIZ/LeaveFlow
git checkout 011-sales-department
```

### 2. Backend Setup

```bash
# Navigate to API project
cd backend/src/LeaveFlow.Api

# Install dependencies and build
dotnet restore
dotnet build

# Run database migrations (after creating entities)
dotnet ef migrations add AddSalesEntities -p ../LeaveFlow.Infrastructure -s .
dotnet ef database update

# Run the API
dotnet run
```

Backend API runs at: `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend runs at: `http://localhost:4200`

### 4. Combined Startup (Recommended)

Use the existing start script:

```bash
./start-dev.sh
```

## Project Files to Create

### Backend (in order)

#### Entities (`LeaveFlow.Core/Entities/Sales/`)

1. `Customer.cs` - Customer entity with soft delete
2. `Quotation.cs` - Main quotation entity
3. `QuotationLineItem.cs` - Line item entity
4. `PaymentMilestone.cs` - Payment milestone entity
5. `Project.cs` - Project entity
6. `CatalogItem.cs` - Product/service catalog
7. `SalesNotification.cs` - Notification entity
8. `FollowUpReminder.cs` - Follow-up reminder entity

#### Enums (`LeaveFlow.Core/Enums/`)

1. `QuotationStatus.cs`
2. `ProjectStatus.cs`
3. `DiscountType.cs`
4. `LineItemType.cs`
5. `NotificationType.cs`

#### DbContext Configuration (`LeaveFlow.Infrastructure/Data/`)

Add to `AppDbContext.cs`:
- DbSets for all Sales entities
- Entity configurations (indexes, relationships)

#### Services (`LeaveFlow.Infrastructure/Services/Sales/`)

1. `CustomerService.cs` - CRUD + search + follow-ups
2. `QuotationService.cs` - CRUD + status transitions + calculations
3. `QuotationNumberGenerator.cs` - Unique number generation
4. `QuotationPdfService.cs` - PDF generation using QuestPDF
5. `NumberToWordsService.cs` - Thai/English conversion
6. `ProjectService.cs` - CRUD + pipeline + status
7. `CatalogService.cs` - CRUD for catalog items
8. `NotificationService.cs` - CRUD + scheduling
9. `SalesDashboardService.cs` - Analytics queries

#### Controllers (`LeaveFlow.Api/Controllers/Sales/`)

1. `CustomersController.cs`
2. `QuotationsController.cs`
3. `ProjectsController.cs`
4. `CatalogController.cs`
5. `NotificationsController.cs`
6. `DashboardController.cs`

### Frontend (in order)

#### Services (`src/app/core/services/sales/`)

1. `customer.service.ts`
2. `quotation.service.ts`
3. `project.service.ts`
4. `catalog.service.ts`
5. `notification.service.ts`
6. `dashboard.service.ts`

#### Models (`src/app/core/models/sales/`)

1. `customer.model.ts`
2. `quotation.model.ts`
3. `project.model.ts`
4. `catalog-item.model.ts`
5. `notification.model.ts`

#### Feature Module (`src/app/features/sales/`)

```
sales/
├── sales.routes.ts
├── customers/
│   ├── customer-list/
│   │   ├── customer-list.component.ts
│   │   └── customer-list.component.html
│   ├── customer-form/
│   │   ├── customer-form.component.ts
│   │   └── customer-form.component.html
│   └── customer-profile/
│       ├── customer-profile.component.ts
│       └── customer-profile.component.html
├── quotations/
│   ├── quotation-list/
│   ├── quotation-form/
│   ├── quotation-preview/
│   └── line-item-editor/
├── projects/
│   ├── project-pipeline/
│   ├── project-detail/
│   └── project-card/
├── catalog/
│   ├── catalog-list/
│   └── catalog-form/
├── notifications/
│   └── notification-center/
└── dashboard/
    └── sales-dashboard/
```

## API Endpoint Summary

| Module        | Base Path                  | Key Endpoints              |
| ------------- | -------------------------- | -------------------------- |
| Customers     | `/api/sales/customers`     | CRUD, follow-ups           |
| Quotations    | `/api/sales/quotations`    | CRUD, status, PDF, convert |
| Projects      | `/api/sales/projects`      | CRUD, pipeline, status     |
| Catalog       | `/api/sales/catalog`       | CRUD, categories           |
| Notifications | `/api/sales/notifications` | List, read, preferences    |
| Dashboard     | `/api/sales/dashboard`     | Metrics, funnel, team      |

See [contracts/](./contracts/) for full OpenAPI specifications.

## Key Implementation Notes

### PDF Generation

Using QuestPDF for C# PDF generation:

```bash
cd backend/src/LeaveFlow.Infrastructure
dotnet add package QuestPDF
```

### Angular CDK for Kanban

Already included in Angular CDK:

```typescript
// In project-pipeline.component.ts
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
```

### Tenant Isolation

All queries MUST filter by `CompanyId`:

```csharp
// In any service method
var customerId = GetCurrentCompanyId();
return await _context.Customers
    .Where(c => c.CompanyId == companyId && !c.IsDeleted)
    .ToListAsync();
```

### Quotation Number Sequence

Thread-safe number generation:

```csharp
// QuotationNumberGenerator.cs
public async Task<string> Generate(int companyId)
{
    // Uses database lock to ensure uniqueness
    // Format: QT{year}-{sequence:D5}
}
```

## Testing

### Backend Tests

```bash
cd backend/tests/LeaveFlow.Tests
dotnet test --filter "Sales"
```

### Frontend Tests

```bash
cd frontend
npm run test -- --include="**/sales/**"
```

## Definition of Done

- [ ] All entities created with migrations
- [ ] All service methods implemented
- [ ] All API endpoints working
- [ ] All frontend components created
- [ ] PDF generation working
- [ ] Kanban pipeline working
- [ ] Basic unit tests passing
- [ ] Manual testing complete

## Resources

- [spec.md](./spec.md) - Feature specification
- [data-model.md](./data-model.md) - Entity definitions
- [contracts/](./contracts/) - OpenAPI specifications
- [research.md](./research.md) - Technology decisions
