using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Interfaces;

namespace LeaveFlow.Core.Entities.Sales;

public class CatalogAttachment : IAuditableEntity
{
    public int Id { get; set; }
    
    public int CatalogItemId { get; set; }
    public CatalogItem CatalogItem { get; set; } = null!;
    
    [Required]
    [MaxLength(255)]
    public string FileName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(500)]
    public string FilePath { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string ContentType { get; set; } = string.Empty;
    
    public long Size { get; set; }
    
    // IAuditableEntity implementation
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
}
