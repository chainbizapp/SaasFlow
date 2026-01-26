using LeaveFlow.Core.Entities.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IVendorService
{
    Task<Vendor> CreateAsync(Vendor vendor);
    Task<Vendor?> GetByIdAsync(int id);
    Task<IEnumerable<Vendor>> GetListAsync(bool includeInactive = false);
    Task<Vendor> UpdateAsync(Vendor vendor);
    Task DeleteAsync(int id); // Soft delete
}
