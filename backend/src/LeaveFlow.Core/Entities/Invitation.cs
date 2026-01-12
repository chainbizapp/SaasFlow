using System.ComponentModel.DataAnnotations;

namespace LeaveFlow.Core.Entities;

public class Invitation
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(36)]
    public string Token { get; set; } = string.Empty;
    
    public int CompanyId { get; set; }
    public Company? Company { get; set; }

    [Required] 
    [MaxLength(200)]
    public string Email { get; set; } = string.Empty;
    
    public int CreatedByUserId { get; set; }
    public User? CreatedBy { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; }
    
    public bool IsUsed { get; set; } = false;
    
    public int? UsedByUserId { get; set; }
    public User? UsedBy { get; set; }
    
    public DateTime? UsedAt { get; set; }
}
