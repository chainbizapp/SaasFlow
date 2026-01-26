using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Service for managing catalog items
/// </summary>
public class CatalogService : ICatalogService
{
    private readonly AppDbContext _context;

    public CatalogService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(IEnumerable<CatalogItem> Items, int TotalCount)> GetCatalogItemsAsync(
        int companyId,
        string? search = null,
        string? category = null,
        bool? isActive = true,
        int page = 1,
        int pageSize = 50)
    {
        var query = _context.CatalogItems
            .Where(c => c.CompanyId == companyId)
            .AsQueryable();

        // Filter by active status if specified
        if (isActive.HasValue)
        {
            query = query.Where(c => c.IsActive == isActive.Value);
        }

        // Filter by category
        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(c => c.Category == category);
        }

        // Search by name, SKU, or description
        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(c => 
                c.Name.ToLower().Contains(searchLower) ||
                (c.Sku != null && c.Sku.ToLower().Contains(searchLower)) ||
                c.Description.ToLower().Contains(searchLower));
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderBy(c => c.Category)
            .ThenBy(c => c.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<CatalogItem?> GetCatalogItemByIdAsync(int id, int companyId)
    {
        return await _context.CatalogItems
            .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == companyId);
    }

    public async Task<CatalogItem> CreateCatalogItemAsync(CatalogItem item, int companyId, int userId)
    {
        item.CompanyId = companyId;
        item.CreatedById = userId;
        item.CreatedAt = DateTime.UtcNow;
        item.IsActive = true;

        _context.CatalogItems.Add(item);
        await _context.SaveChangesAsync();

        return item;
    }

    public async Task<bool> UpdateCatalogItemAsync(CatalogItem item, int userId)
    {
        var existingItem = await _context.CatalogItems
            .FirstOrDefaultAsync(c => c.Id == item.Id && c.CompanyId == item.CompanyId);

        if (existingItem == null)
        {
            return false;
        }

        existingItem.Name = item.Name;
        existingItem.Sku = item.Sku;
        existingItem.Description = item.Description;
        existingItem.UnitPrice = item.UnitPrice;
        existingItem.Unit = item.Unit;
        existingItem.Category = item.Category;
        existingItem.IsActive = item.IsActive;
        item.MinPrice = item.MinPrice;
        item.MaxPrice = item.MaxPrice;
        existingItem.MinPrice = item.MinPrice;
        existingItem.MaxPrice = item.MaxPrice;
        existingItem.UpdatedById = userId;
        existingItem.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeactivateCatalogItemAsync(int id, int companyId, int userId)
    {
        var item = await _context.CatalogItems
            .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == companyId);

        if (item == null)
        {
            return false;
        }

        item.IsActive = false;
        item.UpdatedById = userId;
        item.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<string>> GetCategoriesAsync(int companyId)
    {
        return await _context.CatalogItems
            .Where(c => c.CompanyId == companyId && c.Category != null)
            .Select(c => c.Category!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync();
    }

    public async Task<CatalogAttachment> AddAttachmentAsync(int catalogItemId, string fileName, string filePath, string contentType, long size, int companyId, int userId)
    {
        // Verify catalog item belongs to company
        var item = await _context.CatalogItems
            .FirstOrDefaultAsync(c => c.Id == catalogItemId && c.CompanyId == companyId);
            
        if (item == null)
        {
            throw new ArgumentException("Catalog item not found or does not belong to company");
        }

        var attachment = new CatalogAttachment
        {
            CatalogItemId = catalogItemId,
            FileName = fileName,
            FilePath = filePath,
            ContentType = contentType,
            Size = size,
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.CatalogAttachments.Add(attachment);
        await _context.SaveChangesAsync();

        return attachment;
    }

    public async Task<bool> DeleteAttachmentAsync(int attachmentId, int companyId)
    {
        var attachment = await _context.CatalogAttachments
            .Include(a => a.CatalogItem)
            .FirstOrDefaultAsync(a => a.Id == attachmentId && a.CatalogItem.CompanyId == companyId);

        if (attachment == null)
        {
            return false;
        }

        _context.CatalogAttachments.Remove(attachment);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<CatalogAttachment>> GetAttachmentsAsync(int catalogItemId, int companyId)
    {
        // Verify catalog item access implicitly by relationship query
        // Or explicitly if needed, but direct query is efficient
        return await _context.CatalogAttachments
            .Include(a => a.CatalogItem)
            .Where(a => a.CatalogItemId == catalogItemId && a.CatalogItem.CompanyId == companyId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();
    }
}
