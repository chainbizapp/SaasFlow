using LeaveFlow.Core.DTOs.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IReceiptPdfService
{
    Task<byte[]> GenerateAsync(ReceiptDto receipt);
}
