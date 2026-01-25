using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service interface for Quotation management operations
/// </summary>
public interface IQuotationService
{
    // CRUD Operations
    Task<Quotation?> GetByIdAsync(int id, int companyId);
    Task<(IEnumerable<Quotation> Items, int TotalCount)> GetListAsync(
        int companyId,
        QuotationStatus? status = null,
        int? customerId = null,
        string? search = null,
        DateTime? fromDate = null,
        DateTime? toDate = null,
        int page = 1,
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false);
    Task<Quotation> CreateAsync(Quotation quotation);
    Task<Quotation> UpdateAsync(Quotation quotation);
    Task<bool> DeleteAsync(int id, int companyId);
    
    // Status Transitions
    Task<Quotation> IssueAsync(int id, int companyId, int userId);
    Task<Quotation> AcceptAsync(int id, int companyId, int userId);
    Task<Quotation> RejectAsync(int id, int companyId, int userId, string? reason);
    Task<Quotation> MarkExpiredAsync(int id, int companyId);
    
    // Line Items
    Task<Quotation> AddLineItemAsync(int quotationId, int companyId, QuotationLineItem item);
    Task<Quotation> UpdateLineItemAsync(int quotationId, int companyId, QuotationLineItem item);
    Task<Quotation> RemoveLineItemAsync(int quotationId, int companyId, int lineItemId);
    Task<Quotation> ReorderLineItemsAsync(int quotationId, int companyId, int[] itemIds);
    
    // Payment Milestones
    Task<Quotation> SetPaymentMilestonesAsync(int quotationId, int companyId, IEnumerable<PaymentMilestone> milestones);
    
    // Calculations
    void RecalculateTotals(Quotation quotation);
    
    // PDF Generation
    Task<byte[]> GeneratePdfAsync(int id, int companyId);
    
    // Versioning
    Task<Quotation> CreateNewVersionAsync(int id, int companyId, int userId);
    
    // Convert to Project
    Task<int> ConvertToProjectAsync(int id, int companyId, int userId);
}

/// <summary>
/// DTO for quotation summary list
/// </summary>
public class QuotationSummaryDto
{
    public int Id { get; set; }
    public string QuotationNo { get; set; } = string.Empty;
    public string? ProjectName { get; set; }
    public string CustomerCompanyName { get; set; } = string.Empty;
    public QuotationStatus Status { get; set; }
    public DateTime IssueDate { get; set; }
    public DateTime ValidUntilDate { get; set; }
    public decimal GrandTotal { get; set; }
    public string Currency { get; set; } = "THB";
    public int Version { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
}
