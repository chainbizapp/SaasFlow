using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers.Sales;

[ApiController]
[Route("api/sales/quotations")]
[Authorize(Policy = "Sales")]
public class QuotationsController : ControllerBase
{
    private readonly IQuotationService _quotationService;
    private readonly ICustomerService _customerService;
    private readonly ILogger<QuotationsController> _logger;

    public QuotationsController(
        IQuotationService quotationService,
        ICustomerService customerService,
        ILogger<QuotationsController> logger)
    {
        _quotationService = quotationService;
        _customerService = customerService;
        _logger = logger;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId") ?? "0");
    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0");

    /// <summary>
    /// Get paginated list of quotations
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<QuotationListResponse>> GetQuotations(
        [FromQuery] QuotationStatus? status,
        [FromQuery] int? customerId,
        [FromQuery] string? search,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? sortBy = null,
        [FromQuery] bool sortDescending = false)
    {
        var companyId = GetCompanyId();
        var (items, totalCount) = await _quotationService.GetListAsync(
            companyId, status, customerId, search, fromDate, toDate, page, pageSize, sortBy, sortDescending);

        return Ok(new QuotationListResponse
        {
            Items = items.Select(MapToSummaryDto),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
        });
    }

    /// <summary>
    /// Get quotation by ID with all details
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<QuotationDetailDto>> GetQuotation(int id)
    {
        var quotation = await _quotationService.GetByIdAsync(id, GetCompanyId());
        if (quotation == null)
            return NotFound();

        return Ok(MapToDetailDto(quotation));
    }

    /// <summary>
    /// Create a new quotation
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<QuotationDetailDto>> CreateQuotation([FromBody] QuotationCreateRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        // Get customer for snapshot
        var customer = await _customerService.GetByIdAsync(request.CustomerId, companyId);
        if (customer == null)
            return BadRequest("Customer not found");

        var quotation = new Quotation
        {
            CompanyId = companyId,
            IssueDate = (request.IssueDate?.Date ?? DateTime.UtcNow.Date).ToUniversalTime(),
            ValidUntilDate = (request.ValidUntilDate?.Date ?? DateTime.UtcNow.Date.AddDays(30)).ToUniversalTime(),
            
            // Customer snapshot
            CustomerId = customer.Id,
            CustomerCompanyName = customer.CompanyName,
            CustomerAddress = customer.Address,
            CustomerTaxId = customer.TaxId,
            CustomerContactName = customer.ContactName,
            CustomerContactPosition = customer.ContactPosition,
            CustomerContactPhone = customer.ContactPhone,
            CustomerContactEmail = customer.ContactEmail,
            
            // Project info
            ProjectName = request.ProjectName,
            ProjectCode = request.ProjectCode,
            ReferenceDocument = request.ReferenceDocument,
            
            // Commercial terms
            Currency = request.Currency ?? "THB",
            VatRate = request.VatRate ?? 0.07m,
            WithholdingTaxRate = request.WithholdingTaxRate,
            WarrantyMonths = request.WarrantyMonths,
            
            // Payment terms
            PaymentTermDescription = request.PaymentTermDescription,
            DeliveryTimeline = request.DeliveryTimeline,
            ServiceStartDate = request.ServiceStartDate?.ToUniversalTime(),
            ServiceEndDate = request.ServiceEndDate?.ToUniversalTime(),
            
            // Discounts
            SpecialDiscountName = request.SpecialDiscountName,
            SpecialDiscountType = request.SpecialDiscountType,
            SpecialDiscountValue = request.SpecialDiscountValue,
            PromotionName = request.PromotionName,
            PromotionAmount = request.PromotionAmount,
            
            // MA
            MaIncluded = request.MaIncluded,
            MaFreeMonths = request.MaFreeMonths,
            MaRate = request.MaRate,
            MaAmount = request.MaAmount,
            MaCoverageDescription = request.MaCoverageDescription,
            MaStartDate = request.MaStartDate?.ToUniversalTime(),
            MaEndDate = request.MaEndDate?.ToUniversalTime(),
            
            // Warranty
            WarrantyIncluded = request.WarrantyIncluded,
            WarrantyDurationMonths = request.WarrantyDurationMonths,
            WarrantyCoverageDescription = request.WarrantyCoverageDescription,
            WarrantyStartCondition = request.WarrantyStartCondition,
            
            // T&C
            TermsAndConditions = request.TermsAndConditions,
            
            // Signatures
            SupplierAuthorizedName = request.SupplierAuthorizedName,
            SupplierPosition = request.SupplierPosition,
            CompanySealRequired = request.CompanySealRequired,
            
            // Footer
            ConfidentialityNotice = request.ConfidentialityNotice,
            ContactReminder = request.ContactReminder,
            
            CreatedById = userId
        };

        var created = await _quotationService.CreateAsync(quotation);
        _logger.LogInformation("Quotation {QuotationNo} created by user {UserId}", created.QuotationNo, userId);

        return CreatedAtAction(nameof(GetQuotation), new { id = created.Id }, MapToDetailDto(created));
    }

    /// <summary>
    /// Update an existing quotation
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<QuotationDetailDto>> UpdateQuotation(int id, [FromBody] QuotationUpdateRequest request)
    {
        var companyId = GetCompanyId();
        var quotation = await _quotationService.GetByIdAsync(id, companyId);
        
        if (quotation == null)
            return NotFound();

        if (quotation.Status != QuotationStatus.Draft)
            return BadRequest("Only draft quotations can be edited");

        // Update fields
        quotation.IssueDate = (request.IssueDate?.Date ?? quotation.IssueDate).ToUniversalTime();
        quotation.ValidUntilDate = (request.ValidUntilDate?.Date ?? quotation.ValidUntilDate).ToUniversalTime();
        quotation.ProjectName = request.ProjectName;
        quotation.ProjectCode = request.ProjectCode;
        quotation.ReferenceDocument = request.ReferenceDocument;
        quotation.Currency = request.Currency ?? quotation.Currency;
        quotation.VatRate = request.VatRate ?? quotation.VatRate;
        quotation.WithholdingTaxRate = request.WithholdingTaxRate;
        quotation.WarrantyMonths = request.WarrantyMonths;
        quotation.PaymentTermDescription = request.PaymentTermDescription;
        quotation.DeliveryTimeline = request.DeliveryTimeline;
        quotation.ServiceStartDate = request.ServiceStartDate?.ToUniversalTime();
        quotation.ServiceEndDate = request.ServiceEndDate?.ToUniversalTime();
        quotation.SpecialDiscountName = request.SpecialDiscountName;
        quotation.SpecialDiscountType = request.SpecialDiscountType;
        quotation.SpecialDiscountValue = request.SpecialDiscountValue;
        quotation.PromotionName = request.PromotionName;
        quotation.PromotionAmount = request.PromotionAmount;
        quotation.MaIncluded = request.MaIncluded;
        quotation.MaFreeMonths = request.MaFreeMonths;
        quotation.MaRate = request.MaRate;
        quotation.MaAmount = request.MaAmount;
        quotation.MaCoverageDescription = request.MaCoverageDescription;
        quotation.MaStartDate = request.MaStartDate?.ToUniversalTime();
        quotation.MaEndDate = request.MaEndDate?.ToUniversalTime();
        quotation.WarrantyIncluded = request.WarrantyIncluded;
        quotation.WarrantyDurationMonths = request.WarrantyDurationMonths;
        quotation.WarrantyCoverageDescription = request.WarrantyCoverageDescription;
        quotation.WarrantyStartCondition = request.WarrantyStartCondition;
        quotation.TermsAndConditions = request.TermsAndConditions;
        quotation.SupplierAuthorizedName = request.SupplierAuthorizedName;
        quotation.SupplierPosition = request.SupplierPosition;
        quotation.CompanySealRequired = request.CompanySealRequired;
        quotation.ConfidentialityNotice = request.ConfidentialityNotice;
        quotation.ContactReminder = request.ContactReminder;
        quotation.UpdatedById = GetUserId();

        var updated = await _quotationService.UpdateAsync(quotation);
        return Ok(MapToDetailDto(updated));
    }

    /// <summary>
    /// Delete a quotation (draft only)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteQuotation(int id)
    {
        try
        {
            var result = await _quotationService.DeleteAsync(id, GetCompanyId());
            if (!result)
                return NotFound();

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // ==================== Status Transitions ====================

    /// <summary>
    /// Issue a quotation (Draft -> Issued)
    /// </summary>
    [HttpPost("{id}/issue")]
    public async Task<ActionResult<QuotationDetailDto>> IssueQuotation(int id)
    {
        try
        {
            var quotation = await _quotationService.IssueAsync(id, GetCompanyId(), GetUserId());
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>
    /// Accept a quotation (Issued -> Accepted)
    /// </summary>
    [HttpPost("{id}/accept")]
    public async Task<ActionResult<QuotationDetailDto>> AcceptQuotation(int id)
    {
        try
        {
            var quotation = await _quotationService.AcceptAsync(id, GetCompanyId(), GetUserId());
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>
    /// Reject a quotation (Issued -> Rejected)
    /// </summary>
    [HttpPost("{id}/reject")]
    public async Task<ActionResult<QuotationDetailDto>> RejectQuotation(int id, [FromBody] RejectQuotationRequest request)
    {
        try
        {
            var quotation = await _quotationService.RejectAsync(id, GetCompanyId(), GetUserId(), request.Reason);
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // ==================== Line Items ====================

    /// <summary>
    /// Add a line item to a quotation
    /// </summary>
    [HttpPost("{id}/line-items")]
    public async Task<ActionResult<QuotationDetailDto>> AddLineItem(int id, [FromBody] LineItemRequest request)
    {
        try
        {
            var item = new QuotationLineItem
            {
                ItemType = request.ItemType,
                IsSectionHeader = request.IsSectionHeader,
                Description = request.Description,
                PhaseName = request.PhaseName,
                Quantity = request.Quantity,
                Unit = request.Unit,
                UnitPrice = request.UnitPrice,
                LineDiscountType = request.LineDiscountType,
                LineDiscountValue = request.LineDiscountValue,
                CatalogItemId = request.CatalogItemId
            };

            var quotation = await _quotationService.AddLineItemAsync(id, GetCompanyId(), item);
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>
    /// Update a line item
    /// </summary>
    [HttpPut("{id}/line-items/{lineItemId}")]
    public async Task<ActionResult<QuotationDetailDto>> UpdateLineItem(int id, int lineItemId, [FromBody] LineItemRequest request)
    {
        try
        {
            var item = new QuotationLineItem
            {
                Id = lineItemId,
                ItemType = request.ItemType,
                IsSectionHeader = request.IsSectionHeader,
                Description = request.Description,
                PhaseName = request.PhaseName,
                Quantity = request.Quantity,
                Unit = request.Unit,
                UnitPrice = request.UnitPrice,
                LineDiscountType = request.LineDiscountType,
                LineDiscountValue = request.LineDiscountValue
            };

            var quotation = await _quotationService.UpdateLineItemAsync(id, GetCompanyId(), item);
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>
    /// Remove a line item
    /// </summary>
    [HttpDelete("{id}/line-items/{lineItemId}")]
    public async Task<ActionResult<QuotationDetailDto>> RemoveLineItem(int id, int lineItemId)
    {
        try
        {
            var quotation = await _quotationService.RemoveLineItemAsync(id, GetCompanyId(), lineItemId);
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>
    /// Reorder line items
    /// </summary>
    [HttpPost("{id}/line-items/reorder")]
    public async Task<ActionResult<QuotationDetailDto>> ReorderLineItems(int id, [FromBody] int[] itemIds)
    {
        try
        {
            var quotation = await _quotationService.ReorderLineItemsAsync(id, GetCompanyId(), itemIds);
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // ==================== Payment Milestones ====================

    /// <summary>
    /// Set payment milestones for a quotation
    /// </summary>
    [HttpPut("{id}/payment-milestones")]
    public async Task<ActionResult<QuotationDetailDto>> SetPaymentMilestones(int id, [FromBody] PaymentMilestoneRequest[] milestones)
    {
        try
        {
            var items = milestones.Select(m => new PaymentMilestone
            {
                MilestoneCode = m.MilestoneCode,
                Description = m.Description,
                PaymentPercentage = m.PaymentPercentage,
                TargetDate = m.TargetDate?.ToUniversalTime(),
                AlertEnabled = m.AlertEnabled,
                NotifyBeforeDays = m.NotifyBeforeDays
            });

            var quotation = await _quotationService.SetPaymentMilestonesAsync(id, GetCompanyId(), items);
            return Ok(MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // ==================== PDF Generation ====================

    /// <summary>
    /// Generate PDF for a quotation
    /// </summary>
    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> GeneratePdf(int id)
    {
        try
        {
            var pdfBytes = await _quotationService.GeneratePdfAsync(id, GetCompanyId());
            
            var quotation = await _quotationService.GetByIdAsync(id, GetCompanyId());
            var filename = $"Quotation_{quotation?.QuotationNo ?? id.ToString()}.pdf";
            
            return File(pdfBytes, "application/pdf", filename);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // ==================== Versioning ====================

    /// <summary>
    /// Create a new version of a quotation
    /// </summary>
    [HttpPost("{id}/new-version")]
    public async Task<ActionResult<QuotationDetailDto>> CreateNewVersion(int id)
    {
        try
        {
            var quotation = await _quotationService.CreateNewVersionAsync(id, GetCompanyId(), GetUserId());
            return CreatedAtAction(nameof(GetQuotation), new { id = quotation.Id }, MapToDetailDto(quotation));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // ==================== Conversion ====================

    /// <summary>
    /// Convert accepted quotation to project
    /// </summary>
    [HttpPost("{id}/convert")]
    public async Task<ActionResult<int>> ConvertToProject(int id)
    {
        try
        {
            var projectId = await _quotationService.ConvertToProjectAsync(id, GetCompanyId(), GetUserId());
            return Ok(new { ProjectId = projectId });
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // ==================== Mapping Methods ====================

    private static QuotationSummaryDto MapToSummaryDto(Quotation q) => new()
    {
        Id = q.Id,
        QuotationNo = q.QuotationNo,
        ProjectName = q.ProjectName,
        CustomerCompanyName = q.CustomerCompanyName,
        Status = q.Status,
        IssueDate = q.IssueDate,
        ValidUntilDate = q.ValidUntilDate,
        GrandTotal = q.GrandTotal,
        Currency = q.Currency,
        Version = q.Version,
        CreatedAt = q.CreatedAt,
        CreatedByName = q.CreatedBy?.FullName
    };

    private static QuotationDetailDto MapToDetailDto(Quotation q) => new()
    {
        Id = q.Id,
        QuotationNo = q.QuotationNo,
        TemplateCode = q.TemplateCode,
        Version = q.Version,
        Status = q.Status,
        IssueDate = q.IssueDate,
        ValidUntilDate = q.ValidUntilDate,
        
        // Project
        ProjectName = q.ProjectName,
        ProjectCode = q.ProjectCode,
        ReferenceDocument = q.ReferenceDocument,
        
        // Customer
        CustomerId = q.CustomerId,
        CustomerCompanyName = q.CustomerCompanyName,
        CustomerAddress = q.CustomerAddress,
        CustomerTaxId = q.CustomerTaxId,
        CustomerContactName = q.CustomerContactName,
        CustomerContactPosition = q.CustomerContactPosition,
        CustomerContactPhone = q.CustomerContactPhone,
        CustomerContactEmail = q.CustomerContactEmail,
        
        // Commercial
        Currency = q.Currency,
        VatRate = q.VatRate,
        WithholdingTaxRate = q.WithholdingTaxRate,
        WarrantyMonths = q.WarrantyMonths,
        
        // Payment
        PaymentTermDescription = q.PaymentTermDescription,
        DeliveryTimeline = q.DeliveryTimeline,
        ServiceStartDate = q.ServiceStartDate,
        ServiceEndDate = q.ServiceEndDate,
        
        // Discounts
        SpecialDiscountName = q.SpecialDiscountName,
        SpecialDiscountType = q.SpecialDiscountType,
        SpecialDiscountValue = q.SpecialDiscountValue,
        PromotionName = q.PromotionName,
        PromotionAmount = q.PromotionAmount,
        
        // Totals
        Subtotal = q.Subtotal,
        TotalDiscount = q.TotalDiscount,
        TotalBeforeVat = q.TotalBeforeVat,
        VatAmount = q.VatAmount,
        GrandTotal = q.GrandTotal,
        
        // MA
        MaIncluded = q.MaIncluded,
        MaFreeMonths = q.MaFreeMonths,
        MaRate = q.MaRate,
        MaAmount = q.MaAmount,
        MaCoverageDescription = q.MaCoverageDescription,
        MaStartDate = q.MaStartDate,
        MaEndDate = q.MaEndDate,
        
        // Warranty
        WarrantyIncluded = q.WarrantyIncluded,
        WarrantyDurationMonths = q.WarrantyDurationMonths,
        WarrantyCoverageDescription = q.WarrantyCoverageDescription,
        WarrantyStartCondition = q.WarrantyStartCondition,
        
        // T&C
        TermsAndConditions = q.TermsAndConditions,
        
        // Signatures
        SupplierAuthorizedName = q.SupplierAuthorizedName,
        SupplierPosition = q.SupplierPosition,
        SupplierSignatureDate = q.SupplierSignatureDate,
        CustomerAuthorizedName = q.CustomerAuthorizedName,
        CustomerPosition = q.CustomerPosition,
        CustomerSignatureDate = q.CustomerSignatureDate,
        CompanySealRequired = q.CompanySealRequired,
        
        // Footer
        ConfidentialityNotice = q.ConfidentialityNotice,
        ContactReminder = q.ContactReminder,
        
        // Lifecycle
        SentDate = q.SentDate,
        AcceptedDate = q.AcceptedDate,
        RejectedDate = q.RejectedDate,
        RejectionReason = q.RejectionReason,
        ApprovedDate = q.ApprovedDate,
        
        // Audit
        CreatedAt = q.CreatedAt,
        CreatedByName = q.CreatedBy?.FullName,
        UpdatedAt = q.UpdatedAt,
        
        // Collections
        LineItems = q.LineItems.OrderBy(li => li.ItemNo).Select(MapLineItemDto).ToList(),
        PaymentMilestones = q.PaymentMilestones.OrderBy(pm => pm.DisplayOrder).Select(MapMilestoneDto).ToList()
    };

    private static LineItemDto MapLineItemDto(QuotationLineItem li) => new()
    {
        Id = li.Id,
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
    };

    private static PaymentMilestoneDto MapMilestoneDto(PaymentMilestone pm) => new()
    {
        Id = pm.Id,
        MilestoneCode = pm.MilestoneCode,
        Description = pm.Description,
        PaymentPercentage = pm.PaymentPercentage,
        DisplayOrder = pm.DisplayOrder,
        TargetDate = pm.TargetDate,
        AlertEnabled = pm.AlertEnabled,
        NotifyBeforeDays = pm.NotifyBeforeDays
    };
}

// ==================== DTOs ====================

public class QuotationListResponse
{
    public IEnumerable<QuotationSummaryDto> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}

public class QuotationDetailDto
{
    public int Id { get; set; }
    public string QuotationNo { get; set; } = string.Empty;
    public string? TemplateCode { get; set; }
    public int Version { get; set; }
    public QuotationStatus Status { get; set; }
    public DateTime IssueDate { get; set; }
    public DateTime ValidUntilDate { get; set; }
    
    // Project
    public string? ProjectName { get; set; }
    public string? ProjectCode { get; set; }
    public string? ReferenceDocument { get; set; }
    
    // Customer
    public int CustomerId { get; set; }
    public string CustomerCompanyName { get; set; } = string.Empty;
    public string CustomerAddress { get; set; } = string.Empty;
    public string? CustomerTaxId { get; set; }
    public string CustomerContactName { get; set; } = string.Empty;
    public string? CustomerContactPosition { get; set; }
    public string CustomerContactPhone { get; set; } = string.Empty;
    public string CustomerContactEmail { get; set; } = string.Empty;
    
    // Commercial
    public string Currency { get; set; } = "THB";
    public decimal VatRate { get; set; }
    public decimal? WithholdingTaxRate { get; set; }
    public int? WarrantyMonths { get; set; }
    
    // Payment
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
    
    // Totals
    public decimal Subtotal { get; set; }
    public decimal TotalDiscount { get; set; }
    public decimal TotalBeforeVat { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrandTotal { get; set; }
    
    // MA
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
    
    // T&C
    public string? TermsAndConditions { get; set; }
    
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
    public DateTime? ApprovedDate { get; set; }
    
    // Audit
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Collections
    public List<LineItemDto> LineItems { get; set; } = [];
    public List<PaymentMilestoneDto> PaymentMilestones { get; set; } = [];
}

public class QuotationCreateRequest
{
    public required int CustomerId { get; set; }
    public DateTime? IssueDate { get; set; }
    public DateTime? ValidUntilDate { get; set; }
    public string? ProjectName { get; set; }
    public string? ProjectCode { get; set; }
    public string? ReferenceDocument { get; set; }
    public string? Currency { get; set; }
    public decimal? VatRate { get; set; }
    public decimal? WithholdingTaxRate { get; set; }
    public int? WarrantyMonths { get; set; }
    public string? PaymentTermDescription { get; set; }
    public string? DeliveryTimeline { get; set; }
    public DateTime? ServiceStartDate { get; set; }
    public DateTime? ServiceEndDate { get; set; }
    public string? SpecialDiscountName { get; set; }
    public DiscountType? SpecialDiscountType { get; set; }
    public decimal? SpecialDiscountValue { get; set; }
    public string? PromotionName { get; set; }
    public decimal? PromotionAmount { get; set; }
    public bool MaIncluded { get; set; }
    public int? MaFreeMonths { get; set; }
    public decimal? MaRate { get; set; }
    public decimal? MaAmount { get; set; }
    public string? MaCoverageDescription { get; set; }
    public DateTime? MaStartDate { get; set; }
    public DateTime? MaEndDate { get; set; }
    public bool WarrantyIncluded { get; set; }
    public int? WarrantyDurationMonths { get; set; }
    public string? WarrantyCoverageDescription { get; set; }
    public string? WarrantyStartCondition { get; set; }
    public string? TermsAndConditions { get; set; }
    public string? SupplierAuthorizedName { get; set; }
    public string? SupplierPosition { get; set; }
    public bool CompanySealRequired { get; set; }
    public string? ConfidentialityNotice { get; set; }
    public string? ContactReminder { get; set; }
}

public class QuotationUpdateRequest : QuotationCreateRequest { }

public class RejectQuotationRequest
{
    public string? Reason { get; set; }
}

public class LineItemDto
{
    public int Id { get; set; }
    public int ItemNo { get; set; }
    public LineItemType ItemType { get; set; }
    public bool IsSectionHeader { get; set; }
    public string Description { get; set; } = string.Empty;
    public string? PhaseName { get; set; }
    public decimal? Quantity { get; set; }
    public string? Unit { get; set; }
    public decimal? UnitPrice { get; set; }
    public DiscountType? LineDiscountType { get; set; }
    public decimal? LineDiscountValue { get; set; }
    public decimal? LineAmount { get; set; }
    public int? CatalogItemId { get; set; }
}

public class LineItemRequest
{
    public required string Description { get; set; }
    public LineItemType ItemType { get; set; }
    public bool IsSectionHeader { get; set; }
    public string? PhaseName { get; set; }
    public decimal? Quantity { get; set; }
    public string? Unit { get; set; }
    public decimal? UnitPrice { get; set; }
    public DiscountType? LineDiscountType { get; set; }
    public decimal? LineDiscountValue { get; set; }
    public int? CatalogItemId { get; set; }
}

public class PaymentMilestoneDto
{
    public int Id { get; set; }
    public string MilestoneCode { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal PaymentPercentage { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime? TargetDate { get; set; }
    public bool AlertEnabled { get; set; }
    public int? NotifyBeforeDays { get; set; }
}

public class PaymentMilestoneRequest
{
    public required string MilestoneCode { get; set; }
    public required string Description { get; set; }
    public decimal PaymentPercentage { get; set; }
    public DateTime? TargetDate { get; set; }
    public bool AlertEnabled { get; set; }
    public int? NotifyBeforeDays { get; set; }
}
