using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IFinanceInvoiceService
{
    Task<FinanceInvoice> CreateAsync(FinanceInvoice invoice);
    Task<FinanceInvoice> CreateFromQuotationAsync(int quotationId, int creatorId, int? milestoneId = null);
    Task<FinanceInvoice?> GetByIdAsync(int id);
    Task<IEnumerable<FinanceInvoice>> GetListAsync(DocumentStatus? status = null, int? customerId = null);
    Task<FinanceInvoice> UpdateAsync(FinanceInvoice invoice);
    Task UpdateStatusAsync(int id, DocumentStatus status, int userId);
    Task UpdatePoDocumentAsync(int id, string? path, string? poNumber = null);
    Task DeleteAsync(int id); // Soft delete or Cancel
}
