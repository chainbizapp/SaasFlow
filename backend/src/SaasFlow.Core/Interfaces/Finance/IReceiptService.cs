using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Entities.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IReceiptService
{
    Task<ReceiptDto> CreateAsync(CreateReceiptRequest request);
    Task<ReceiptDto> UpdateAsync(int id, UpdateReceiptRequest request);
    Task<ReceiptDto?> GetByIdAsync(int id);
    Task<List<ReceiptDto>> GetListAsync();
    
    // Future: Cancel receipt, generated PDF
}
