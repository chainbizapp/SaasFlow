using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class VendorService : IVendorService
{
    private readonly AppDbContext _context;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public VendorService(AppDbContext context, ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _companyAccessor = companyAccessor;
    }

    public async Task<Vendor> CreateAsync(Vendor vendor)
    {
        vendor.CompanyId = _companyAccessor.CompanyId;
        if (vendor.CompanyId == 0) throw new InvalidOperationException("Company context required");
        
        _context.Vendors.Add(vendor);
        await _context.SaveChangesAsync();
        return vendor;
    }

    public async Task<Vendor?> GetByIdAsync(int id)
    {
        return await _context.Vendors
            .Include(v => v.Company)
            .FirstOrDefaultAsync(v => v.Id == id);
    }

    public async Task<IEnumerable<Vendor>> GetListAsync(bool includeInactive = false)
    {
        var companyId = _companyAccessor.CompanyId;
        var query = _context.Vendors.Where(v => v.CompanyId == companyId && !v.IsDeleted);
        
        if (!includeInactive)
        {
            query = query.Where(v => v.IsActive);
        }

        return await query.OrderBy(v => v.CompanyName).ToListAsync();
    }

    public async Task<Vendor> UpdateAsync(Vendor vendor)
    {
        vendor.UpdatedAt = DateTime.UtcNow;
        _context.Entry(vendor).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return vendor;
    }

    public async Task DeleteAsync(int id)
    {
        var vendor = await _context.Vendors.FindAsync(id);
        if (vendor != null)
        {
            vendor.IsDeleted = true;
            vendor.DeletedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
    }
}
