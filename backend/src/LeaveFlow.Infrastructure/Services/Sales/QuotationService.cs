using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Service for Quotation management operations
/// </summary>
public class QuotationService : IQuotationService
{
    private readonly AppDbContext _context;
    private readonly IDocumentSequenceService _sequenceService;
    private readonly IQuotationPdfService? _pdfService;

    public QuotationService(
        AppDbContext context, 
        IDocumentSequenceService sequenceService,
        IQuotationPdfService? pdfService = null)
    {
        _context = context;
        _sequenceService = sequenceService;
        _pdfService = pdfService;
    }

    public async Task<Quotation?> GetByIdAsync(int id, int companyId)
    {
        return await _context.Quotations
            .Include(q => q.LineItems.OrderBy(li => li.ItemNo))
            .Include(q => q.PaymentMilestones.OrderBy(pm => pm.DisplayOrder))
            .Include(q => q.Customer)
            .Include(q => q.CreatedBy)
            .Include(q => q.Company)
            .FirstOrDefaultAsync(q => q.Id == id && q.CompanyId == companyId);
    }

    public async Task<(IEnumerable<Quotation> Items, int TotalCount)> GetListAsync(
        int companyId,
        QuotationStatus? status = null,
        int? customerId = null,
        string? search = null,
        DateTime? fromDate = null,
        DateTime? toDate = null,
        int page = 1,
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false)
    {
        var query = _context.Quotations
            .Where(q => q.CompanyId == companyId);

        // Filters
        if (status.HasValue)
            query = query.Where(q => q.Status == status.Value);

        if (customerId.HasValue)
            query = query.Where(q => q.CustomerId == customerId.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(q =>
                q.QuotationNo.ToLower().Contains(searchLower) ||
                q.CustomerCompanyName.ToLower().Contains(searchLower) ||
                (q.ProjectName != null && q.ProjectName.ToLower().Contains(searchLower)));
        }

        if (fromDate.HasValue)
            query = query.Where(q => q.IssueDate >= fromDate.Value);

        if (toDate.HasValue)
            query = query.Where(q => q.IssueDate <= toDate.Value);

        var totalCount = await query.CountAsync();

        // Sorting
        query = sortBy?.ToLower() switch
        {
            "quotationno" => sortDescending
                ? query.OrderByDescending(q => q.QuotationNo)
                : query.OrderBy(q => q.QuotationNo),
            "issuedate" => sortDescending
                ? query.OrderByDescending(q => q.IssueDate)
                : query.OrderBy(q => q.IssueDate),
            "grandtotal" => sortDescending
                ? query.OrderByDescending(q => q.GrandTotal)
                : query.OrderBy(q => q.GrandTotal),
            "customer" => sortDescending
                ? query.OrderByDescending(q => q.CustomerCompanyName)
                : query.OrderBy(q => q.CustomerCompanyName),
            _ => query.OrderByDescending(q => q.CreatedAt)
        };

        // Pagination
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(q => q.CreatedBy)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Quotation> CreateAsync(Quotation quotation)
    {
        // Set default dates if not provided
        if (quotation.IssueDate == default)
            quotation.IssueDate = DateTime.UtcNow.Date;
        if (quotation.ValidUntilDate == default)
            quotation.ValidUntilDate = DateTime.UtcNow.Date.AddDays(30);

        // Generate quotation number
        quotation.QuotationNo = await _sequenceService.GetNextNumberAsync(quotation.CompanyId, FinanceDocumentType.Quotation, quotation.IssueDate);
        quotation.CreatedAt = DateTime.UtcNow;
        quotation.Status = QuotationStatus.Draft;
        
        // Snapshot Sales Person Info
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.UserId == quotation.CreatedById);

        if (employee != null)
        {
            quotation.SalesPersonName = employee.FullName;
            quotation.SalesPersonPhone = employee.Phone;
            quotation.SalesPersonEmail = employee.Email;
            
            // Also default the SupplierAuthorizedName if empty
            if (string.IsNullOrEmpty(quotation.SupplierAuthorizedName))
            {
                 quotation.SupplierAuthorizedName = employee.FullName;
                 quotation.SupplierPosition = employee.JobTitle;
            }
        }
        


        RecalculateTotals(quotation);

        _context.Quotations.Add(quotation);
        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> UpdateAsync(Quotation quotation)
    {
        quotation.UpdatedAt = DateTime.UtcNow;
        RecalculateTotals(quotation);
        _context.Quotations.Update(quotation);
        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<bool> DeleteAsync(int id, int companyId)
    {
        var quotation = await _context.Quotations
            .FirstOrDefaultAsync(q => q.Id == id && q.CompanyId == companyId);

        if (quotation == null) return false;

        // Only allow deleting drafts
        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Only draft quotations can be deleted");

        _context.Quotations.Remove(quotation);
        await _context.SaveChangesAsync();
        return true;
    }

    // Status Transitions
    public async Task<Quotation> IssueAsync(int id, int companyId, int userId)
    {
        var quotation = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Only draft quotations can be issued");

        quotation.Status = QuotationStatus.Issued;
        quotation.SentDate = DateTime.UtcNow;
        quotation.UpdatedById = userId;
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> AcceptAsync(int id, int companyId, int userId)
    {
        var quotation = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Issued)
            throw new InvalidOperationException("Only issued quotations can be accepted");

        quotation.Status = QuotationStatus.Accepted;
        quotation.AcceptedDate = DateTime.UtcNow;
        quotation.ApprovedById = userId;
        quotation.ApprovedDate = DateTime.UtcNow;
        quotation.UpdatedById = userId;
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> RejectAsync(int id, int companyId, int userId, string? reason)
    {
        var quotation = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Issued)
            throw new InvalidOperationException("Only issued quotations can be rejected");

        quotation.Status = QuotationStatus.Rejected;
        quotation.RejectedDate = DateTime.UtcNow;
        quotation.RejectionReason = reason;
        quotation.UpdatedById = userId;
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> MarkExpiredAsync(int id, int companyId)
    {
        var quotation = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Issued)
            throw new InvalidOperationException("Only issued quotations can be marked as expired");

        quotation.Status = QuotationStatus.Expired;
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    // Line Items
    public async Task<Quotation> AddLineItemAsync(int quotationId, int companyId, QuotationLineItem item)
    {
        var quotation = await GetByIdAsync(quotationId, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Can only modify draft quotations");

        // Set item number
        item.ItemNo = quotation.LineItems.Count > 0 
            ? quotation.LineItems.Max(li => li.ItemNo) + 1 
            : 1;
        item.QuotationId = quotationId;

        // Calculate line amount
        if (!item.IsSectionHeader && item.Quantity.HasValue && item.UnitPrice.HasValue)
        {
            var lineTotal = item.Quantity.Value * item.UnitPrice.Value;
            if (item.LineDiscountType.HasValue && item.LineDiscountValue.HasValue)
            {
                lineTotal -= item.LineDiscountType == DiscountType.Percentage
                    ? lineTotal * (item.LineDiscountValue.Value / 100)
                    : item.LineDiscountValue.Value;
            }
            item.LineAmount = lineTotal;
        }

        quotation.LineItems.Add(item);
        RecalculateTotals(quotation);
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> UpdateLineItemAsync(int quotationId, int companyId, QuotationLineItem item)
    {
        var quotation = await GetByIdAsync(quotationId, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Can only modify draft quotations");

        var existing = quotation.LineItems.FirstOrDefault(li => li.Id == item.Id)
            ?? throw new KeyNotFoundException("Line item not found");

        // Update fields
        existing.Description = item.Description;
        existing.PhaseName = item.PhaseName;
        existing.ItemType = item.ItemType;
        existing.IsSectionHeader = item.IsSectionHeader;
        existing.Quantity = item.Quantity;
        existing.Unit = item.Unit;
        existing.UnitPrice = item.UnitPrice;
        existing.LineDiscountType = item.LineDiscountType;
        existing.LineDiscountValue = item.LineDiscountValue;

        // Recalculate line amount
        if (!existing.IsSectionHeader && existing.Quantity.HasValue && existing.UnitPrice.HasValue)
        {
            var lineTotal = existing.Quantity.Value * existing.UnitPrice.Value;
            if (existing.LineDiscountType.HasValue && existing.LineDiscountValue.HasValue)
            {
                lineTotal -= existing.LineDiscountType == DiscountType.Percentage
                    ? lineTotal * (existing.LineDiscountValue.Value / 100)
                    : existing.LineDiscountValue.Value;
            }
            existing.LineAmount = lineTotal;
        }
        else
        {
            existing.LineAmount = null;
        }

        RecalculateTotals(quotation);
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> RemoveLineItemAsync(int quotationId, int companyId, int lineItemId)
    {
        var quotation = await GetByIdAsync(quotationId, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Can only modify draft quotations");

        var item = quotation.LineItems.FirstOrDefault(li => li.Id == lineItemId)
            ?? throw new KeyNotFoundException("Line item not found");

        _context.QuotationLineItems.Remove(item);
        RecalculateTotals(quotation);
        quotation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return quotation;
    }

    public async Task<Quotation> ReorderLineItemsAsync(int quotationId, int companyId, int[] itemIds)
    {
        var quotation = await GetByIdAsync(quotationId, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Can only modify draft quotations");

        for (int i = 0; i < itemIds.Length; i++)
        {
            var item = quotation.LineItems.FirstOrDefault(li => li.Id == itemIds[i]);
            if (item != null)
                item.ItemNo = i + 1;
        }

        quotation.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return quotation;
    }

    // Payment Milestones
    public async Task<Quotation> SetPaymentMilestonesAsync(int quotationId, int companyId, IEnumerable<PaymentMilestone> milestones)
    {
        var quotation = await GetByIdAsync(quotationId, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Draft)
            throw new InvalidOperationException("Can only modify draft quotations");

        // Remove existing milestones
        _context.PaymentMilestones.RemoveRange(quotation.PaymentMilestones);

        // Add new milestones
        int order = 1;
        foreach (var milestone in milestones)
        {
            milestone.QuotationId = quotationId;
            milestone.DisplayOrder = order++;
            _context.PaymentMilestones.Add(milestone);
        }

        quotation.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return quotation;
    }

    // Calculations
    public void RecalculateTotals(Quotation quotation)
    {
        // Calculate subtotal from line items
        quotation.Subtotal = quotation.LineItems
            .Where(li => !li.IsSectionHeader && li.LineAmount.HasValue)
            .Sum(li => li.LineAmount!.Value);

        // Calculate total discount
        quotation.TotalDiscount = 0;
        if (quotation.SpecialDiscountType.HasValue && quotation.SpecialDiscountValue.HasValue)
        {
            quotation.TotalDiscount = quotation.SpecialDiscountType == DiscountType.Percentage
                ? quotation.Subtotal * (quotation.SpecialDiscountValue.Value / 100)
                : quotation.SpecialDiscountValue.Value;
        }
        if (quotation.PromotionAmount.HasValue)
        {
            quotation.TotalDiscount += quotation.PromotionAmount.Value;
        }

        // Calculate totals
        quotation.TotalBeforeVat = quotation.Subtotal - quotation.TotalDiscount;
        quotation.VatAmount = quotation.TotalBeforeVat * (quotation.VatRate / 100);
        quotation.GrandTotal = quotation.TotalBeforeVat + quotation.VatAmount;
    }

    // PDF Generation
    public async Task<byte[]> GeneratePdfAsync(int id, int companyId)
    {
        var quotation = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (_pdfService == null)
            throw new InvalidOperationException("PDF service is not configured");

        return await _pdfService.GenerateAsync(quotation);
    }

    // Versioning
    public async Task<Quotation> CreateNewVersionAsync(int id, int companyId, int userId)
    {
        var original = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        // Clone the quotation
        var newVersion = new Quotation
        {
            CompanyId = original.CompanyId,
            Version = original.Version + 1,
            Status = QuotationStatus.Draft,
            IssueDate = DateTime.UtcNow.Date,
            ValidUntilDate = DateTime.UtcNow.Date.AddDays(30),
            
            // Copy customer snapshot
            CustomerId = original.CustomerId,
            CustomerCompanyName = original.CustomerCompanyName,
            CustomerAddress = original.CustomerAddress,
            CustomerTaxId = original.CustomerTaxId,
            CustomerContactName = original.CustomerContactName,
            CustomerContactPosition = original.CustomerContactPosition,
            CustomerContactPhone = original.CustomerContactPhone,
            CustomerContactEmail = original.CustomerContactEmail,
            
            // Copy Sales Person Snapshot
            SalesPersonName = original.SalesPersonName,
            SalesPersonPhone = original.SalesPersonPhone,
            SalesPersonEmail = original.SalesPersonEmail,
            
            // Copy all other fields
            TemplateCode = original.TemplateCode,
            ProjectName = original.ProjectName,
            ProjectCode = original.ProjectCode,
            ReferenceDocument = original.ReferenceDocument,
            Currency = original.Currency,
            VatRate = original.VatRate,
            WithholdingTaxRate = original.WithholdingTaxRate,
            WarrantyMonths = original.WarrantyMonths,
            PaymentTermDescription = original.PaymentTermDescription,
            DeliveryTimeline = original.DeliveryTimeline,
            ServiceStartDate = original.ServiceStartDate,
            ServiceEndDate = original.ServiceEndDate,
            SpecialDiscountName = original.SpecialDiscountName,
            SpecialDiscountType = original.SpecialDiscountType,
            SpecialDiscountValue = original.SpecialDiscountValue,
            PromotionName = original.PromotionName,
            PromotionAmount = original.PromotionAmount,
            MaIncluded = original.MaIncluded,
            MaFreeMonths = original.MaFreeMonths,
            MaRate = original.MaRate,
            MaAmount = original.MaAmount,
            MaCoverageDescription = original.MaCoverageDescription,
            MaStartDate = original.MaStartDate,
            MaEndDate = original.MaEndDate,
            WarrantyIncluded = original.WarrantyIncluded,
            WarrantyDurationMonths = original.WarrantyDurationMonths,
            WarrantyCoverageDescription = original.WarrantyCoverageDescription,
            WarrantyStartCondition = original.WarrantyStartCondition,
            TermsAndConditions = original.TermsAndConditions,
            SupplierAuthorizedName = original.SupplierAuthorizedName,
            SupplierPosition = original.SupplierPosition,
            ConfidentialityNotice = original.ConfidentialityNotice,
            ContactReminder = original.ContactReminder,
            CompanySealRequired = original.CompanySealRequired,
            
            CreatedById = userId
        };

        // Clone line items
        foreach (var li in original.LineItems)
        {
            newVersion.LineItems.Add(new QuotationLineItem
            {
                ItemNo = li.ItemNo,
                ItemType = li.ItemType,
                IsSectionHeader = li.IsSectionHeader,
                Description = li.Description,
                PhaseName = li.PhaseName,
                Quantity = li.Quantity,
                Unit = li.Unit,
                UnitPrice = li.UnitPrice,
                LineDiscountType = li.LineDiscountType,
                LineDiscountValue = li.LineDiscountValue,
                LineAmount = li.LineAmount,
                CatalogItemId = li.CatalogItemId
            });
        }

        // Clone payment milestones
        foreach (var pm in original.PaymentMilestones)
        {
            newVersion.PaymentMilestones.Add(new PaymentMilestone
            {
                MilestoneCode = pm.MilestoneCode,
                Description = pm.Description,
                PaymentPercentage = pm.PaymentPercentage,
                DisplayOrder = pm.DisplayOrder
            });
        }

        return await CreateAsync(newVersion);
    }

    // Convert to Project (placeholder - will be implemented in Phase 5)
    // Convert to Project
    public async Task<int> ConvertToProjectAsync(int id, int companyId, int userId)
    {
        var quotation = await GetByIdAsync(id, companyId)
            ?? throw new KeyNotFoundException("Quotation not found");

        if (quotation.Status != QuotationStatus.Accepted)
            throw new InvalidOperationException("Only accepted quotations can be converted to projects");

        // Check if project already exists
        var existingProject = await _context.Projects
            .FirstOrDefaultAsync(p => p.QuotationId == id && p.CompanyId == companyId);
        
        if (existingProject != null)
            return existingProject.Id;

        // Create new project
        var project = new Project
        {
            CompanyId = companyId,
            Name = !string.IsNullOrWhiteSpace(quotation.ProjectName) 
                ? quotation.ProjectName 
                : $"Project {quotation.QuotationNo}",
            Description = $"Created from Quotation {quotation.QuotationNo}",
            Status = ProjectStatus.New,
            CustomerId = quotation.CustomerId,
            QuotationId = quotation.Id,
            StartDate = quotation.ServiceStartDate ?? DateTime.UtcNow.Date,
            EndDate = quotation.ServiceEndDate,
            Value = quotation.GrandTotal,
            Tags = "[\"From Quotation\"]",
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        return project.Id;
    }
}
