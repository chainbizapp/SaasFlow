using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;

namespace SaasFlow.Infrastructure.Services;

public class AssetService : IAssetService
{
    private readonly AppDbContext _context;

    public AssetService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AssetAssignment> AssignAsync(int companyId, int employeeId, string assetName, DateTime assignedDate, string? serialNumber = null, string? assetId = null, int? assignedByUserId = null)
    {
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.Id == employeeId && e.CompanyId == companyId);
        
        if (employee == null)
            throw new KeyNotFoundException($"Employee {employeeId} not found.");

        var asset = new AssetAssignment
        {
            CompanyId = companyId,
            EmployeeId = employeeId,
            AssetName = assetName,
            SerialNumber = serialNumber,
            AssetId = assetId,
            AssignedDate = assignedDate,
            Status = AssetStatus.Assigned,
            AssignedByUserId = assignedByUserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.AssetAssignments.Add(asset);
        await _context.SaveChangesAsync();
        return asset;
    }

    public async Task<AssetAssignment> ReturnAsync(int id, int companyId, DateTime returnDate, string? returnedCondition = null, AssetStatus status = AssetStatus.Returned)
    {
        var asset = await _context.AssetAssignments
            .FirstOrDefaultAsync(a => a.Id == id && a.CompanyId == companyId);

        if (asset == null)
            throw new KeyNotFoundException($"Asset Assignment {id} not found.");

        asset.ReturnDate = returnDate;
        asset.ReturnedCondition = returnedCondition;
        asset.Status = status;

        await _context.SaveChangesAsync();
        return asset;
    }

    public async Task<IEnumerable<AssetAssignment>> GetByEmployeeAsync(int employeeId, int companyId)
    {
        return await _context.AssetAssignments
            .Include(a => a.AssignedBy)
            .Where(a => a.EmployeeId == employeeId && a.CompanyId == companyId)
            .OrderByDescending(a => a.AssignedDate)
            .ToListAsync();
    }

    public async Task<IEnumerable<AssetAssignment>> GetAllAsync(int companyId, AssetStatus? status = null)
    {
        var query = _context.AssetAssignments
            .Include(a => a.Employee)
            .Where(a => a.CompanyId == companyId);

        if (status.HasValue)
        {
            query = query.Where(a => a.Status == status.Value);
        }

        return await query.OrderByDescending(a => a.AssignedDate).ToListAsync();
    }

    public async Task<AssetAssignment> UpdateAsync(int id, int companyId, string? assetName = null, string? serialNumber = null, string? assetId = null, DateTime? assignedDate = null)
    {
        var asset = await _context.AssetAssignments
            .FirstOrDefaultAsync(a => a.Id == id && a.CompanyId == companyId);

        if (asset == null)
            throw new KeyNotFoundException($"Asset Assignment {id} not found.");

        if (!string.IsNullOrEmpty(assetName)) asset.AssetName = assetName;
        if (serialNumber != null) asset.SerialNumber = serialNumber;
        if (assetId != null) asset.AssetId = assetId;
        if (assignedDate.HasValue) asset.AssignedDate = assignedDate.Value;

        await _context.SaveChangesAsync();
        return asset;
    }

    public async Task DeleteAsync(int id, int companyId)
    {
        var asset = await _context.AssetAssignments
            .FirstOrDefaultAsync(a => a.Id == id && a.CompanyId == companyId);

        if (asset != null)
        {
            _context.AssetAssignments.Remove(asset);
            await _context.SaveChangesAsync();
        }
    }
}
