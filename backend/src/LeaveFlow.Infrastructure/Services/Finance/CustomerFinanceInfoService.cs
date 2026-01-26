using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class CustomerFinanceInfoService : ICustomerFinanceInfoService
{
    private readonly AppDbContext _context;

    public CustomerFinanceInfoService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CustomerFinanceInfo?> GetByCustomerIdAsync(int customerId)
    {
        return await _context.CustomerFinanceInfos
            .AsNoTracking()
            .Include(x => x.DefaultRevenueAccount)
            .FirstOrDefaultAsync(x => x.CustomerId == customerId);
    }

    public async Task<CustomerFinanceInfo> SaveAsync(CustomerFinanceInfo info)
    {
        var existing = await _context.CustomerFinanceInfos
            .FirstOrDefaultAsync(x => x.CustomerId == info.CustomerId);

        if (existing == null)
        {
            info.CreatedAt = DateTime.UtcNow;
            _context.CustomerFinanceInfos.Add(info);
            existing = info;
        }
        else
        {
            existing.PaymentTermsDays = info.PaymentTermsDays;
            existing.CreditLimit = info.CreditLimit;
            existing.DefaultRevenueAccountId = info.DefaultRevenueAccountId;
            existing.UpdatedAt = DateTime.UtcNow;
            _context.CustomerFinanceInfos.Update(existing);
        }

        await _context.SaveChangesAsync();
        return existing;
    }
}
