using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Entities.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IReceiptService
{
    Task<ReceiptDto> CreateAsync(CreateReceiptRequest request);
    Task<ReceiptDto?> GetByIdAsync(int id);
    Task<List<ReceiptDto>> GetListAsync();
    
    // Future: Cancel receipt, generated PDF
}
