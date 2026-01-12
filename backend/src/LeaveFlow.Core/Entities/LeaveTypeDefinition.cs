using System.ComponentModel.DataAnnotations;

namespace LeaveFlow.Core.Entities;

public class LeaveTypeDefinition
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    public int DefaultDays { get; set; }
    
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    public bool IsActive { get; set; } = true;
}
