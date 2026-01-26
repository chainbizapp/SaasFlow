using LeaveFlow.Core.Entities.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IFinanceInvoicePdfService
{
    Task<byte[]> GenerateAsync(FinanceInvoice invoice);
}
