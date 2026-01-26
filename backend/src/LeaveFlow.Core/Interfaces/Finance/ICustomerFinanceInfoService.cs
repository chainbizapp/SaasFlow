using LeaveFlow.Core.Entities.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface ICustomerFinanceInfoService
{
    Task<CustomerFinanceInfo?> GetByCustomerIdAsync(int customerId);
    Task<CustomerFinanceInfo> SaveAsync(CustomerFinanceInfo info);
}
