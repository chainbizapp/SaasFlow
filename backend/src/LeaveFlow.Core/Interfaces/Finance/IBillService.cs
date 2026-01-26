using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IBillService
{
    Task<Bill> CreateAsync(Bill bill);
    Task<Bill?> GetByIdAsync(int id);
    Task<IEnumerable<Bill>> GetListAsync(DocumentStatus? status = null, int? vendorId = null);
    Task<Bill> UpdateAsync(Bill bill);
    Task UpdateStatusAsync(int id, DocumentStatus status, int userId);
    Task DeleteAsync(int id); // Soft delete or Void
}
