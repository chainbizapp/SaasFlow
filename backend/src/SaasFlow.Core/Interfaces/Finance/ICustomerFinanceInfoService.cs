using SaasFlow.Core.Entities.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface ICustomerFinanceInfoService
{
    Task<CustomerFinanceInfo?> GetByCustomerIdAsync(int customerId);
    Task<CustomerFinanceInfo> SaveAsync(CustomerFinanceInfo info);
}
