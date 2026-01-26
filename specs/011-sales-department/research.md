# Research: Sales Department Module

**Feature**: 011-sales-department  
**Date**: 2026-01-22  
**Status**: Complete

## Research Tasks

### 1. PDF Generation Library for .NET

**Decision**: QuestPDF

**Rationale**: 
- Fluent C# API - no HTML/CSS templates needed
- MIT licensed, fully open source
- Excellent documentation and active community
- Supports complex layouts (tables, headers/footers, page numbers)
- No external dependencies (no Chromium, no wkhtmltopdf)
- Already similar to the existing approach in LeaveFlow

**Alternatives Considered**:
| Library              | Rejected Because                                               |
| -------------------- | -------------------------------------------------------------- |
| iTextSharp           | Complex licensing (AGPL), requires commercial license for SaaS |
| PdfSharp             | Limited layout capabilities, manual positioning required       |
| DinkToPdf            | Requires wkhtmltopdf binary installation                       |
| Puppeteer/Playwright | Heavy dependency (Chromium), slower startup                    |

---

### 2. Thai Number-to-Words Conversion

**Decision**: Custom Implementation

**Rationale**:
- Simple algorithm (no external dependencies)
- Full control over formatting and edge cases
- Thai number words follow consistent patterns
- Can include both Thai and English in same service

**Implementation Pattern**:
```csharp
public interface INumberToWordsService
{
    string ConvertToThaiWords(decimal amount);
    string ConvertToEnglishWords(decimal amount);
}
```

**Alternatives Considered**:
| Option                   | Rejected Because                                       |
| ------------------------ | ------------------------------------------------------ |
| Humanizer.Core           | English-only, no Thai support                          |
| External API             | Network dependency, latency concerns                   |
| NPM package for frontend | Inconsistency between backend PDF and frontend preview |

---

### 3. Quotation Number Sequence Strategy

**Decision**: Tenant-scoped database sequence with year prefix

**Rationale**:
- Format: `QT[YEAR]-[5-digit sequence]` (e.g., QT2026-00001)
- Sequence resets each year
- Tenant-isolated to prevent cross-tenant leakage
- Database-level locking for concurrent safety

**Implementation Pattern**:
```csharp
public class QuotationNumberGenerator
{
    // Uses a tenant-scoped counter table
    // Format: QT{year}-{sequence:D5}
    // Thread-safe with database transaction
}
```

**Alternatives Considered**:
| Option            | Rejected Because                                    |
| ----------------- | --------------------------------------------------- |
| GUID-based        | Not human-readable, poor for customer communication |
| Global sequence   | Cross-tenant visibility risk                        |
| In-memory counter | Unsafe on multi-instance deployment                 |

---

### 4. Kanban Pipeline Implementation

**Decision**: Angular CDK Drag-Drop with custom styling

**Rationale**:
- Already included in Angular CDK (no new dependencies)
- Native Angular integration with signals
- Customizable animations and styling
- Accessible (keyboard navigation, ARIA attributes)
- Works well with TailwindCSS

**Implementation Pattern**:
```typescript
// Uses @angular/cdk/drag-drop
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

// Pipeline columns bound to status enum
// Drag-drop triggers API call to update project status
```

**Alternatives Considered**:
| Library               | Rejected Because                       |
| --------------------- | -------------------------------------- |
| ngx-drag-drop         | Additional dependency, less maintained |
| SortableJS            | jQuery-based, not Angular-native       |
| Custom implementation | Unnecessary complexity when CDK exists |

---

### 5. Real-time Notifications Architecture

**Decision**: Polling with SignalR upgrade path

**Rationale**:
- Phase 1: Simple polling (30-second interval) for MVP
- Phase 2: SignalR for real-time push (future enhancement)
- Notification storage in database with read/unread status
- Email notifications via existing EmailService

**Implementation Pattern**:
```typescript
// Phase 1: Polling
@Injectable()
export class NotificationService {
  private pollInterval = 30000;
  
  getUnreadNotifications(): Observable<Notification[]> {
    return interval(this.pollInterval).pipe(
      switchMap(() => this.http.get<Notification[]>('/api/sales/notifications'))
    );
  }
}
```

**Alternatives Considered**:
| Option                   | Rejected Because                                            |
| ------------------------ | ----------------------------------------------------------- |
| SignalR from start       | Added complexity for MVP; defer to Phase 2                  |
| WebSockets raw           | Requires more infrastructure; SignalR is better abstraction |
| Firebase Cloud Messaging | External dependency, not needed for web-only                |

---

### 6. Multi-Currency Support

**Decision**: Single currency (THB) with configurable currency field

**Rationale**:
- MVP focuses on Thai market (THB default)
- Currency stored per quotation (allows future multi-currency)
- Exchange rate handling deferred to future phase
- VAT calculation uses quotation's currency

**Implementation Pattern**:
```csharp
public class Quotation
{
    public string Currency { get; set; } = "THB";
    public decimal VatRate { get; set; } = 0.07m;
    // All amounts stored in quotation's currency
}
```

**Alternatives Considered**:
| Option                         | Rejected Because                        |
| ------------------------------ | --------------------------------------- |
| Full multi-currency from start | Scope creep; defer to user demand       |
| USD-only                       | Not aligned with Thai SME target market |

---

### 7. Audit Trail Implementation

**Decision**: Shadow properties with EF Core interceptors

**Rationale**:
- Automatic timestamp and user tracking
- No manual code in each service
- Consistent across all Sales entities
- Uses existing `SaveChangesInterceptor` pattern from LeaveFlow

**Implementation Pattern**:
```csharp
public interface IAuditableEntity
{
    int CreatedById { get; set; }
    DateTime CreatedAt { get; set; }
    int? UpdatedById { get; set; }
    DateTime? UpdatedAt { get; set; }
}

// Interceptor auto-fills these on SaveChanges
```

**Alternatives Considered**:
| Option                        | Rejected Because                          |
| ----------------------------- | ----------------------------------------- |
| Manual assignment in services | Repetitive, error-prone                   |
| Separate audit log table      | Over-engineering for current requirements |
| Event sourcing                | Massive complexity increase               |

---

### 8. File Attachments for Customers/Projects

**Decision**: Reuse existing FileAttachment infrastructure

**Rationale**:
- LeaveFlow already has file upload/storage
- Consistent UX and API patterns
- Supports multiple file types (PDF, images, documents)
- Linked via polymorphic relationship (EntityType + EntityId)

**Implementation Pattern**:
```csharp
// Existing pattern
public class FileAttachment
{
    public string EntityType { get; set; } // "Customer", "Project", etc.
    public int EntityId { get; set; }
    public string FileName { get; set; }
    public string FilePath { get; set; }
}
```

---

### 9. Dashboard Analytics Queries

**Decision**: Pre-computed metrics with daily refresh

**Rationale**:
- Real-time aggregation too slow for large datasets
- Daily batch job computes and caches metrics
- Near-real-time for current month (computed on request)
- Historical data from pre-computed cache

**Implementation Pattern**:
```csharp
public class SalesDashboardService
{
    // Current month: live query (smaller dataset)
    // Historical: read from SalesMetrics table (pre-computed)
}
```

**Alternatives Considered**:
| Option               | Rejected Because                   |
| -------------------- | ---------------------------------- |
| Real-time only       | Performance degrades at scale      |
| Full pre-computation | Stale data for active period       |
| Materialized views   | PostgreSQL-specific, less portable |

---

## Summary

All NEEDS CLARIFICATION items have been resolved. Key technology decisions:

| Area              | Decision                                   |
| ----------------- | ------------------------------------------ |
| PDF Generation    | QuestPDF                                   |
| Number to Words   | Custom Thai/English implementation         |
| Quotation Numbers | Tenant-scoped DB sequence with year prefix |
| Kanban            | Angular CDK Drag-Drop                      |
| Notifications     | Polling (Phase 1) → SignalR (Phase 2)      |
| Currency          | THB default, configurable per quotation    |
| Audit Trail       | EF Core SaveChangesInterceptor             |
| File Attachments  | Existing LeaveFlow infrastructure          |
| Dashboard         | Pre-computed metrics with daily refresh    |

Ready to proceed to Phase 1: Design & Contracts.
