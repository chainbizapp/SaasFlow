using SaasFlow.Core.Entities.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IFinanceInvoicePdfService
{
    Task<byte[]> GenerateAsync(FinanceInvoice invoice);
}
