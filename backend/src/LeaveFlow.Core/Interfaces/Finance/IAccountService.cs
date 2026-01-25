using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Entities.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IAccountService
{
    Task<List<AccountDto>> GetChartOfAccountsAsync();
    Task<AccountDto> GetAccountAsync(int id);
    Task<AccountDto> CreateAccountAsync(AccountDto dto, int userId);
    Task<AccountDto> UpdateAccountAsync(int id, AccountDto dto, int userId);
    Task DeleteAccountAsync(int id, int userId);
}
