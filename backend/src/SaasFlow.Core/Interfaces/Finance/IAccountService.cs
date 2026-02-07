using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Entities.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IAccountService
{
    Task<List<AccountDto>> GetChartOfAccountsAsync();
    Task<AccountDto> GetAccountAsync(int id);
    Task<AccountDto> CreateAccountAsync(AccountDto dto, int userId);
    Task<AccountDto> UpdateAccountAsync(int id, AccountDto dto, int userId);
    Task DeleteAccountAsync(int id, int userId);
}
