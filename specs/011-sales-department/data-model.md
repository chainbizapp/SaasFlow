# Data Model: Sales Department Module

**Feature**: 011-sales-department  
**Date**: 2026-01-22  
**Status**: Complete

## Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────────┐
│    Customer     │───1:N─│     Quotation       │
└────────┬────────┘       └──────────┬──────────┘
         │                           │
         │                    ┌──────┴──────┐
         │                    │             │
         │               1:N  │        1:N  │
         │                    ▼             ▼
         │         ┌──────────────┐  ┌──────────────┐
         │         │QuotationLine │  │PaymentMile-  │
         │         │    Item      │  │   stone      │
         │         └──────────────┘  └──────────────┘
         │
    1:N  │         ┌─────────────────┐
         └────────▶│     Project     │◀── 0:1 ── Quotation
                   └─────────────────┘

┌─────────────────┐       ┌─────────────────┐
│   CatalogItem   │       │ SalesNotifica-  │
└─────────────────┘       │     tion        │
                          └─────────────────┘

┌─────────────────┐
│FollowUpReminder │──────▶ Customer
└─────────────────┘
```

## Entities

### Customer

```csharp
public class Customer : IAuditableEntity, ISoftDeletable
{
    public int Id { get; set; }
    public int CompanyId { get; set; }  // Tenant isolation
    
    // Company Information
    public string CompanyName { get; set; }  // Required
    public string? TaxId { get; set; }
    public string Address { get; set; }  // Required
    
    // Contact Person
    public string ContactName { get; set; }  // Required (Attention To)
    public string? ContactPosition { get; set; }
    public string ContactPhone { get; set; }  // Required
    public string ContactEmail { get; set; }  // Required
    
    // Metadata
    public string? Tags { get; set; }  // JSON array: ["Lead", "VIP"]
    public string? Notes { get; set; }
    
    // Soft Delete
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; }
    public User CreatedBy { get; set; }
    public ICollection<Quotation> Quotations { get; set; }
    public ICollection<Project> Projects { get; set; }
    public ICollection<FollowUpReminder> FollowUpReminders { get; set; }
}
```

---

### Quotation

```csharp
public class Quotation : IAuditableEntity
{
    public int Id { get; set; }
    public int CompanyId { get; set; }  // Tenant isolation
    
    // Document Identity
    public string QuotationNo { get; set; }  // QT2026-00001
    public string? TemplateCode { get; set; }
    public int Version { get; set; } = 1;
    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;
    public DateTime IssueDate { get; set; }
    public DateTime ValidUntilDate { get; set; }
    
    // Project Reference
    public string? ProjectName { get; set; }
    public string? ProjectCode { get; set; }
    public string? ReferenceDocument { get; set; }
    
    // Customer (snapshot at creation)
    public int CustomerId { get; set; }
    public string CustomerCompanyName { get; set; }
    public string CustomerAddress { get; set; }
    public string? CustomerTaxId { get; set; }
    public string CustomerContactName { get; set; }
    public string? CustomerContactPosition { get; set; }
    public string CustomerContactPhone { get; set; }
    public string CustomerContactEmail { get; set; }
    
    // Commercial Terms
    public string Currency { get; set; } = "THB";
    public decimal VatRate { get; set; } = 0.07m;
    public decimal? WithholdingTaxRate { get; set; } = 0.03m;
    public int? WarrantyMonths { get; set; }
    
    // Payment Terms
    public string? PaymentTermDescription { get; set; }
    public string? DeliveryTimeline { get; set; }
    public DateTime? ServiceStartDate { get; set; }
    public DateTime? ServiceEndDate { get; set; }
    
    // Discounts
    public string? SpecialDiscountName { get; set; }
    public DiscountType? SpecialDiscountType { get; set; }
    public decimal? SpecialDiscountValue { get; set; }
    public string? PromotionName { get; set; }
    public decimal? PromotionAmount { get; set; }
    
    // Price Summary (calculated and stored)
    public decimal Subtotal { get; set; }
    public decimal TotalDiscount { get; set; }
    public decimal TotalBeforeVat { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrandTotal { get; set; }
    
    // Maintenance Agreement
    public bool MaIncluded { get; set; }
    public int? MaFreeMonths { get; set; }
    public decimal? MaRate { get; set; }
    public decimal? MaAmount { get; set; }
    public string? MaCoverageDescription { get; set; }
    public DateTime? MaStartDate { get; set; }
    public DateTime? MaEndDate { get; set; }
    
    // Warranty
    public bool WarrantyIncluded { get; set; }
    public int? WarrantyDurationMonths { get; set; }
    public string? WarrantyCoverageDescription { get; set; }
    public string? WarrantyStartCondition { get; set; }
    
    // Terms & Conditions (JSON blob for flexibility)
    public string? TermsAndConditions { get; set; }  // JSON object
    
    // Signatures
    public string? SupplierAuthorizedName { get; set; }
    public string? SupplierPosition { get; set; }
    public DateTime? SupplierSignatureDate { get; set; }
    public string? CustomerAuthorizedName { get; set; }
    public string? CustomerPosition { get; set; }
    public DateTime? CustomerSignatureDate { get; set; }
    public bool CompanySealRequired { get; set; }
    
    // Footer
    public string? ConfidentialityNotice { get; set; }
    public string? ContactReminder { get; set; }
    
    // Lifecycle
    public DateTime? SentDate { get; set; }
    public DateTime? AcceptedDate { get; set; }
    public DateTime? RejectedDate { get; set; }
    public string? RejectionReason { get; set; }
    public int? ApprovedById { get; set; }
    public DateTime? ApprovedDate { get; set; }
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; }
    public Customer Customer { get; set; }
    public User CreatedBy { get; set; }
    public User? ApprovedBy { get; set; }
    public ICollection<QuotationLineItem> LineItems { get; set; }
    public ICollection<PaymentMilestone> PaymentMilestones { get; set; }
    public Project? Project { get; set; }
}

public enum QuotationStatus
{
    Draft = 0,
    Issued = 1,
    Accepted = 2,
    Rejected = 3,
    Expired = 4
}

public enum DiscountType
{
    Percentage = 0,
    Amount = 1
}
```

---

### QuotationLineItem

```csharp
public class QuotationLineItem
{
    public int Id { get; set; }
    public int QuotationId { get; set; }
    
    // Line Identity
    public int ItemNo { get; set; }  // Display order
    public LineItemType ItemType { get; set; }
    public bool IsSectionHeader { get; set; }  // For phase/section headers
    
    // Content
    public string Description { get; set; }  // Multi-line supported
    public string? PhaseName { get; set; }  // Section grouping
    
    // Pricing (null for section headers)
    public decimal? Quantity { get; set; }
    public string? Unit { get; set; }  // Job, Man-day, Month, Piece
    public decimal? UnitPrice { get; set; }
    public DiscountType? LineDiscountType { get; set; }
    public decimal? LineDiscountValue { get; set; }
    public decimal? LineAmount { get; set; }  // Calculated
    
    // Catalog Reference
    public int? CatalogItemId { get; set; }
    
    // Navigation
    public Quotation Quotation { get; set; }
    public CatalogItem? CatalogItem { get; set; }
}

public enum LineItemType
{
    Service = 0,
    Product = 1,
    Discount = 2,
    Adjustment = 3
}
```

---

### PaymentMilestone

```csharp
public class PaymentMilestone
{
    public int Id { get; set; }
    public int QuotationId { get; set; }
    
    public string MilestoneCode { get; set; }  // M1, M2, M3
    public string Description { get; set; }
    public decimal PaymentPercentage { get; set; }
    public int DisplayOrder { get; set; }
    
    // Navigation
    public Quotation Quotation { get; set; }
}
```

---

### Project

```csharp
public class Project : IAuditableEntity
{
    public int Id { get; set; }
    public int CompanyId { get; set; }  // Tenant isolation
    
    // Identity
    public string ProjectName { get; set; }
    public string? ProjectCode { get; set; }
    
    // References
    public int CustomerId { get; set; }
    public int? QuotationId { get; set; }
    
    // Status
    public ProjectStatus Status { get; set; } = ProjectStatus.New;
    
    // Timeline
    public DateTime StartDate { get; set; }
    public DateTime ExpectedEndDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    
    // Value
    public decimal Value { get; set; }
    public string Currency { get; set; } = "THB";
    
    // Details
    public string? Notes { get; set; }
    
    // Assigned
    public int? AssignedToId { get; set; }
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; }
    public Customer Customer { get; set; }
    public Quotation? Quotation { get; set; }
    public User CreatedBy { get; set; }
    public User? AssignedTo { get; set; }
}

public enum ProjectStatus
{
    New = 0,
    InProgress = 1,
    Review = 2,
    Completed = 3,
    OnHold = 4
}
```

---

### CatalogItem

```csharp
public class CatalogItem : IAuditableEntity
{
    public int Id { get; set; }
    public int CompanyId { get; set; }  // Tenant isolation
    
    // Identity
    public string Name { get; set; }
    public string? Sku { get; set; }
    public string Description { get; set; }
    
    // Pricing
    public decimal UnitPrice { get; set; }
    public string Unit { get; set; }  // Job, Man-day, Month, Piece
    
    // Categorization
    public string? Category { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; }
}
```

---

### SalesNotification

```csharp
public class SalesNotification
{
    public int Id { get; set; }
    public int CompanyId { get; set; }  // Tenant isolation
    
    // Recipient
    public int UserId { get; set; }
    
    // Content
    public NotificationType Type { get; set; }
    public string Title { get; set; }
    public string Message { get; set; }
    
    // Source Reference
    public string EntityType { get; set; }  // Customer, Quotation, Project
    public int EntityId { get; set; }
    
    // Scheduling
    public DateTime ScheduledDate { get; set; }
    public bool IsDelivered { get; set; }
    public DateTime? DeliveredAt { get; set; }
    
    // Status
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }
    
    // Audit
    public DateTime CreatedAt { get; set; }
    
    // Navigation
    public User User { get; set; }
    public Company Company { get; set; }
}

public enum NotificationType
{
    FollowUp = 0,
    QuotationExpiry = 1,
    ProjectMilestone = 2
}
```

---

### FollowUpReminder

```csharp
public class FollowUpReminder
{
    public int Id { get; set; }
    public int CompanyId { get; set; }  // Tenant isolation
    
    // Reference
    public int CustomerId { get; set; }
    
    // Content
    public DateTime ScheduledDate { get; set; }
    public string? Note { get; set; }
    
    // Status
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Navigation
    public Customer Customer { get; set; }
    public User CreatedBy { get; set; }
    public Company Company { get; set; }
}
```

---

## Validation Rules

### Customer
- CompanyName: Required, max 200 characters
- ContactName: Required, max 100 characters
- ContactEmail: Required, valid email format
- ContactPhone: Required, max 20 characters
- Address: Required, max 500 characters

### Quotation
- QuotationNo: Required, unique per tenant
- IssueDate: Required
- ValidUntilDate: Required, must be >= IssueDate
- CustomerContactEmail: Valid email format
- VatRate: 0-1 range (e.g., 0.07 for 7%)
- PaymentMilestones: Sum of percentages must equal 100%

### QuotationLineItem
- ItemNo: Required, unique within quotation
- Description: Required, max 2000 characters
- Quantity, UnitPrice, LineAmount: Required unless IsSectionHeader

### Project
- ProjectName: Required, max 200 characters
- StartDate: Required
- ExpectedEndDate: Required, must be >= StartDate
- Value: Required, >= 0

### CatalogItem
- Name: Required, max 200 characters
- UnitPrice: Required, >= 0
- Unit: Required

---

## State Transitions

### Quotation Status

```
          ┌─────────────────────────────────────────┐
          │                                         │
          ▼                                         │
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│    Draft    │──────│   Issued    │──────│  Accepted   │
└─────────────┘      └──────┬──────┘      └─────────────┘
                            │
                     ┌──────┴──────┐
                     ▼             ▼
              ┌───────────┐  ┌───────────┐
              │ Rejected  │  │  Expired  │
              └───────────┘  └───────────┘

Transitions:
- Draft → Issued: When sent to customer
- Issued → Accepted: Customer accepts
- Issued → Rejected: Customer rejects
- Issued → Expired: ValidUntilDate passes (automatic)
- Rejected → Issued: Can revise and re-issue
- Expired → Issued: Can extend validity and re-issue
- Accepted → Project: Conversion creates project
```

### Project Status

```
┌─────────┐      ┌────────────┐      ┌─────────┐      ┌───────────┐
│   New   │─────▶│ In Progress │─────▶│ Review  │─────▶│ Completed │
└─────────┘      └─────┬──────┘      └─────────┘      └───────────┘
                       │
                       ▼
                 ┌───────────┐
                 │  On Hold  │◀───────── (Any status except Completed)
                 └───────────┘

Transitions:
- Bidirectional between New, InProgress, Review
- OnHold can be entered from any active status
- OnHold can return to previous active status
- Completed is terminal (can only revert to InProgress if needed)
```

---

## Indexes

```sql
-- Customer
CREATE INDEX IX_Customer_CompanyId ON Customer(CompanyId);
CREATE INDEX IX_Customer_CompanyName ON Customer(CompanyId, CompanyName);
CREATE INDEX IX_Customer_IsDeleted ON Customer(CompanyId, IsDeleted);

-- Quotation
CREATE UNIQUE INDEX IX_Quotation_QuotationNo ON Quotation(CompanyId, QuotationNo);
CREATE INDEX IX_Quotation_CustomerId ON Quotation(CustomerId);
CREATE INDEX IX_Quotation_Status ON Quotation(CompanyId, Status);
CREATE INDEX IX_Quotation_ValidUntil ON Quotation(CompanyId, ValidUntilDate) WHERE Status = 1;

-- Project
CREATE INDEX IX_Project_CompanyId ON Project(CompanyId);
CREATE INDEX IX_Project_CustomerId ON Project(CustomerId);
CREATE INDEX IX_Project_Status ON Project(CompanyId, Status);
CREATE INDEX IX_Project_ExpectedEndDate ON Project(CompanyId, ExpectedEndDate);

-- CatalogItem
CREATE INDEX IX_CatalogItem_CompanyId ON CatalogItem(CompanyId);
CREATE INDEX IX_CatalogItem_IsActive ON CatalogItem(CompanyId, IsActive);

-- SalesNotification
CREATE INDEX IX_SalesNotification_UserId ON SalesNotification(UserId, IsRead);
CREATE INDEX IX_SalesNotification_Scheduled ON SalesNotification(ScheduledDate) WHERE IsDelivered = false;

-- FollowUpReminder
CREATE INDEX IX_FollowUpReminder_CustomerId ON FollowUpReminder(CustomerId);
CREATE INDEX IX_FollowUpReminder_Scheduled ON FollowUpReminder(ScheduledDate) WHERE IsCompleted = false;
```
