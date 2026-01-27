using SaasFlow.Core.DTOs.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IReceiptPdfService
{
    Task<byte[]> GenerateAsync(ReceiptDto receipt);
}
