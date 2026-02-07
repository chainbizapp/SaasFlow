using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IBillService
{
    Task<Bill> CreateAsync(Bill bill);
    Task<Bill?> GetByIdAsync(int id);
    Task<IEnumerable<Bill>> GetListAsync(DocumentStatus? status = null, int? vendorId = null);
    Task<Bill> UpdateAsync(Bill bill);
    Task UpdateStatusAsync(int id, DocumentStatus status, int userId);
    Task DeleteAsync(int id); // Soft delete or Void
}
