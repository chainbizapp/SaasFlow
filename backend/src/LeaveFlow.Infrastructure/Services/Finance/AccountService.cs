using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Mapster;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class AccountService : IAccountService
{
    private readonly AppDbContext _context;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public AccountService(AppDbContext context, ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _companyAccessor = companyAccessor;
    }

    public async Task<List<AccountDto>> GetChartOfAccountsAsync()
    {
        var companyId = _companyAccessor.CompanyId;
        var accounts = await _context.Accounts
            .Where(a => a.CompanyId == companyId)
            .OrderBy(a => a.Code)
            .ToListAsync();

        var dtos = accounts.Adapt<List<AccountDto>>();
        
        // Build hierarchy
        var lookup = dtos.ToDictionary(x => x.Id);
        var roots = new List<AccountDto>();

        foreach (var dto in dtos)
        {
            if (dto.ParentId.HasValue && lookup.TryGetValue(dto.ParentId.Value, out var parent))
            {
                parent.Children.Add(dto);
                dto.ParentName = parent.Name;
            }
            else
            {
                roots.Add(dto);
            }
        }

        return roots;
    }

    public async Task<AccountDto> GetAccountAsync(int id)
    {
        var account = await _context.Accounts.FindAsync(id);
        if (account == null) throw new KeyNotFoundException("Account not found");
        return account.Adapt<AccountDto>();
    }

    public async Task<AccountDto> CreateAccountAsync(AccountDto dto, int userId)
    {
        var companyId = _companyAccessor.CompanyId;

        // Check duplicate code
        if (await _context.Accounts.AnyAsync(a => a.CompanyId == companyId && a.Code == dto.Code))
        {
            throw new InvalidOperationException($"Account code {dto.Code} already exists");
        }

        var account = dto.Adapt<Account>();
        account.CompanyId = companyId;
        account.Level = 1; // Default, calculate real level if parent exists

        if (dto.ParentId.HasValue)
        {
            var parent = await _context.Accounts.FindAsync(dto.ParentId.Value);
            if (parent != null)
            {
                account.Level = parent.Level + 1;
                account.AccountType = parent.AccountType; // Inherit type from parent usually
            }
        }

        // For root accounts, Type comes from DTO

        _context.Accounts.Add(account);
        await _context.SaveChangesAsync();

        return account.Adapt<AccountDto>();
    }

    public async Task<AccountDto> UpdateAccountAsync(int id, AccountDto dto, int userId)
    {
        var account = await _context.Accounts.FindAsync(id);
        if (account == null) throw new KeyNotFoundException("Account not found");

        if (account.IsSystemAccount)
        {
             // Maybe restrict editing system accounts?
             // Allowing name change but not code/type usually.
             // For now, let's allow basic edits but be careful.
        }

        if (account.Code != dto.Code)
        {
            if (await _context.Accounts.AnyAsync(a => a.CompanyId == account.CompanyId && a.Code == dto.Code))
                 throw new InvalidOperationException($"Account code {dto.Code} already exists");
        }

        account.Name = dto.Name;
        account.Code = dto.Code;
        // account.Type = dto.Type; // Typcially hard to change type if transactions exist
        
        await _context.SaveChangesAsync();
        return account.Adapt<AccountDto>();
    }

    public async Task DeleteAccountAsync(int id, int userId)
    {
        var account = await _context.Accounts.Include(a => a.Children).FirstOrDefaultAsync(a => a.Id == id);
        if (account == null) return;

        if (account.IsSystemAccount) throw new InvalidOperationException("Cannot delete system account");
        if (account.Children.Any()) throw new InvalidOperationException("Cannot delete account with children");

        // Check for usage in Journal Entries (or Lines) when we have them
        // For now, check if migration added dbset for Lines? Yes, will be.
        // if (await _context.JournalEntryLines.AnyAsync(l => l.AccountId == id)) 
        //    throw new InvalidOperationException("Cannot delete account with transactions");

        _context.Accounts.Remove(account);
        await _context.SaveChangesAsync();
    }
}
