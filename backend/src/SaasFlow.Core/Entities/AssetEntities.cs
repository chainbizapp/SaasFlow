using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities;

public class AssetAssignment
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string AssetName { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string? SerialNumber { get; set; }
    
    [MaxLength(50)]
    public string? AssetId { get; set; } // Internal Asset Tag/ID
    
    [Required]
    public DateTime AssignedDate { get; set; }
    
    public DateTime? ReturnDate { get; set; }
    
    public AssetStatus Status { get; set; }
    
    [MaxLength(500)]
    public string? ReturnedCondition { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public int? AssignedByUserId { get; set; }
    public User? AssignedBy { get; set; }
}
