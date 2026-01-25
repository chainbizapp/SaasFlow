using LeaveFlow.Core.Entities.Sales;

namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service interface for managing catalog items
/// </summary>
public interface ICatalogService
{
    /// <summary>
    /// Get paginated catalog items with optional filtering
    /// </summary>
    Task<(IEnumerable<CatalogItem> Items, int TotalCount)> GetCatalogItemsAsync(
        int companyId,
        string? search = null,
        string? category = null,
        bool? isActive = true,
        int page = 1,
        int pageSize = 50);
    
    /// <summary>
    /// Get a single catalog item by ID
    /// </summary>
    Task<CatalogItem?> GetCatalogItemByIdAsync(int id, int companyId);
    
    /// <summary>
    /// Create a new catalog item
    /// </summary>
    Task<CatalogItem> CreateCatalogItemAsync(CatalogItem item, int companyId, int userId);
    
    /// <summary>
    /// Update an existing catalog item
    /// </summary>
    Task<bool> UpdateCatalogItemAsync(CatalogItem item, int userId);
    
    /// <summary>
    /// Deactivate a catalog item (soft delete)
    /// </summary>
    Task<bool> DeactivateCatalogItemAsync(int id, int companyId, int userId);
    
    /// <summary>
    /// Get all distinct categories for a company
    /// </summary>
    Task<IEnumerable<string>> GetCategoriesAsync(int companyId);

    // Attachments
    Task<CatalogAttachment> AddAttachmentAsync(int catalogItemId, string fileName, string filePath, string contentType, long size, int companyId, int userId);
    Task<bool> DeleteAttachmentAsync(int attachmentId, int companyId);
    Task<IEnumerable<CatalogAttachment>> GetAttachmentsAsync(int catalogItemId, int companyId);
}
