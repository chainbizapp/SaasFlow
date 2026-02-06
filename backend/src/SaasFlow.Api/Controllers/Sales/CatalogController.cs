using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace SaasFlow.Api.Controllers.Sales;

/// <summary>
/// Controller for managing product/service catalog
/// </summary>
[ApiController]
[Route("api/sales/catalog")]
[Authorize(Policy = "Sales")]
public class CatalogController : ControllerBase
{
    private readonly ICatalogService _catalogService;
    private readonly IWebHostEnvironment _environment;

    public CatalogController(ICatalogService catalogService, IWebHostEnvironment environment)
    {
        _catalogService = catalogService;
        _environment = environment;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);

    /// <summary>
    /// Get paginated catalog items with optional filtering
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<CatalogListResponse>> GetCatalogItems(
        [FromQuery] string? search = null,
        [FromQuery] string? category = null,
        [FromQuery] bool? isActive = true,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var companyId = GetCompanyId();

        var (items, totalCount) = await _catalogService.GetCatalogItemsAsync(
            companyId, search, category, isActive, page, pageSize);

        var response = new CatalogListResponse
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };

        return Ok(response);
    }

    /// <summary>
    /// Get a single catalog item by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<CatalogItemDto>> GetCatalogItem(int id)
    {
        var companyId = GetCompanyId();

        var item = await _catalogService.GetCatalogItemByIdAsync(id, companyId);
        if (item == null)
        {
            return NotFound();
        }

        return Ok(MapToDto(item));
    }

    /// <summary>
    /// Create a new catalog item
    /// </summary>
    [HttpPost]
    [Authorize(Policy = "HRAdmin")]  // Admin-only for catalog management
    public async Task<ActionResult<CatalogItemDto>> CreateCatalogItem([FromBody] CatalogItemRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var companyId = GetCompanyId();
        var userId = GetUserId();

        var item = new CatalogItem
        {
            Name = request.Name,
            Sku = request.Sku,
            Description = request.Description,
            UnitPrice = request.UnitPrice,
            Unit = request.Unit,
            Category = request.Category,
            IsActive = request.IsActive ?? true
        };

        var createdItem = await _catalogService.CreateCatalogItemAsync(item, companyId, userId);

        return CreatedAtAction(nameof(GetCatalogItem), new { id = createdItem.Id }, MapToDto(createdItem));
    }

    /// <summary>
    /// Update an existing catalog item
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> UpdateCatalogItem(int id, [FromBody] CatalogItemRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var companyId = GetCompanyId();
        var userId = GetUserId();

        var existingItem = await _catalogService.GetCatalogItemByIdAsync(id, companyId);
        if (existingItem == null)
        {
            return NotFound();
        }

        existingItem.Name = request.Name;
        existingItem.Sku = request.Sku;
        existingItem.Description = request.Description;
        existingItem.UnitPrice = request.UnitPrice;
        existingItem.Unit = request.Unit;
        existingItem.Category = request.Category;
        existingItem.IsActive = request.IsActive ?? existingItem.IsActive;

        await _catalogService.UpdateCatalogItemAsync(existingItem, userId);

        return Ok(MapToDto(existingItem));
    }

    /// <summary>
    /// Deactivate a catalog item (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> DeactivateCatalogItem(int id)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        var success = await _catalogService.DeactivateCatalogItemAsync(id, companyId, userId);
        if (!success)
        {
            return NotFound();
        }

        return NoContent();
    }

    /// <summary>
    /// Get all distinct categories
    /// </summary>
    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<string>>> GetCategories()
    {
        var companyId = GetCompanyId();
        var categories = await _catalogService.GetCategoriesAsync(companyId);
        return Ok(categories);
    }

    /// <summary>
    /// Upload an attachment for a catalog item
    /// </summary>
    [HttpPost("{id}/attachments")]
    public async Task<ActionResult<CatalogAttachmentDto>> UploadAttachment(int id, IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("No file uploaded");
        }

        var companyId = GetCompanyId();
        var userId = GetUserId();

        // 5MB limit
        if (file.Length > 5 * 1024 * 1024)
        {
            return BadRequest("File size exceeds 5MB limit");
        }

        // Save file (in real app, use cloud storage or proper file service)
        // For this demo/monolith, we save to wwwroot/uploads/catalog
        var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"), "uploads", companyId.ToString(), "catalog");
        Directory.CreateDirectory(uploadsFolder);

        var uniqueFileName = $"{Guid.NewGuid()}_{file.FileName}";
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var relativePath = $"/uploads/{companyId}/catalog/{uniqueFileName}";
        
        try
        {
            var attachment = await _catalogService.AddAttachmentAsync(
                id, file.FileName, relativePath, file.ContentType, file.Length, companyId, userId);

            return Ok(new CatalogAttachmentDto
            {
                Id = attachment.Id,
                FileName = attachment.FileName,
                FilePath = attachment.FilePath,
                ContentType = attachment.ContentType,
                Size = attachment.Size,
                UploadedAt = attachment.CreatedAt
            });
        }
        catch (ArgumentException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>
    /// Get attachments for a catalog item
    /// </summary>
    [HttpGet("{id}/attachments")]
    public async Task<ActionResult<IEnumerable<CatalogAttachmentDto>>> GetAttachments(int id)
    {
        var companyId = GetCompanyId();
        var attachments = await _catalogService.GetAttachmentsAsync(id, companyId);

        return Ok(attachments.Select(a => new CatalogAttachmentDto
        {
            Id = a.Id,
            FileName = a.FileName,
            FilePath = a.FilePath,
            ContentType = a.ContentType,
            Size = a.Size,
            UploadedAt = a.CreatedAt
        }));
    }

    /// <summary>
    /// Delete an attachment
    /// </summary>
    [HttpDelete("attachments/{attachmentId}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> DeleteAttachment(int attachmentId)
    {
        var companyId = GetCompanyId();
        var success = await _catalogService.DeleteAttachmentAsync(attachmentId, companyId);

        if (!success)
        {
            return NotFound();
        }

        return NoContent();
    }

    private static CatalogItemDto MapToDto(CatalogItem item)
    {
        return new CatalogItemDto
        {
            Id = item.Id,
            Name = item.Name,
            Sku = item.Sku,
            Description = item.Description,
            UnitPrice = item.UnitPrice,
            MinPrice = item.MinPrice,
            MaxPrice = item.MaxPrice,
            Unit = item.Unit,
            Category = item.Category,
            IsActive = item.IsActive,
            CreatedAt = item.CreatedAt,
            UpdatedAt = item.UpdatedAt
        };
    }
}

// DTOs
public class CatalogItemDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Sku { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public string Unit { get; set; } = string.Empty;
    public string? Category { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CatalogItemRequest
{
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [System.ComponentModel.DataAnnotations.MaxLength(50)]
    public string? Sku { get; set; }
    
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.MaxLength(2000)]
    public string Description { get; set; } = string.Empty;
    
    [System.ComponentModel.DataAnnotations.Range(0, double.MaxValue)]
    public decimal UnitPrice { get; set; }

    [System.ComponentModel.DataAnnotations.Range(0, double.MaxValue)]
    public decimal? MinPrice { get; set; }

    [System.ComponentModel.DataAnnotations.Range(0, double.MaxValue)]
    public decimal? MaxPrice { get; set; }
    
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.MaxLength(50)]
    public string Unit { get; set; } = string.Empty;
    
    [System.ComponentModel.DataAnnotations.MaxLength(100)]
    public string? Category { get; set; }
    
    public bool? IsActive { get; set; }
}

public class CatalogListResponse
{
    public List<CatalogItemDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}

public class CatalogAttachmentDto
{
    public int Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long Size { get; set; }
    public DateTime UploadedAt { get; set; }
}
