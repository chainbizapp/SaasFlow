using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Enums;
namespace LeaveFlow.Core.Entities;

public class DocumentRequirement
{
    public int Id { get; set; }
    
    [Required]
    public string Name { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public DocumentStage Stage { get; set; }
    
    public bool IsMandatory { get; set; }
    
    public string? TemplatePath { get; set; }
    
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
