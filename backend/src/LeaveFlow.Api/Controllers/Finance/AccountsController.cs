using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/accounts")]
public class AccountsController : ControllerBase
{
    private readonly IAccountService _accountService;
    private readonly ICurrentUserService _currentUserService;

    public AccountsController(IAccountService accountService, ICurrentUserService currentUserService)
    {
        _accountService = accountService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<List<AccountDto>>> GetChartOfAccounts()
    {
        var accounts = await _accountService.GetChartOfAccountsAsync();
        return Ok(accounts);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AccountDto>> GetAccount(int id)
    {
        var account = await _accountService.GetAccountAsync(id);
        return Ok(account);
    }

    [HttpPost]
    public async Task<ActionResult<AccountDto>> CreateAccount(AccountDto dto)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0"); // Assuming int userId

        var account = await _accountService.CreateAccountAsync(dto, userId);
        return CreatedAtAction(nameof(GetAccount), new { id = account.Id }, account);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<AccountDto>> UpdateAccount(int id, AccountDto dto)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        var account = await _accountService.UpdateAccountAsync(id, dto, userId);
        return Ok(account);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAccount(int id)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        await _accountService.DeleteAccountAsync(id, userId);
        return NoContent();
    }
}
