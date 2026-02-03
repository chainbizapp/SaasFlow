using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities;

public class AuditLog
{
    public int Id { get; set; }

    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }

    [Required]
    [MaxLength(100)]
    public string EntityName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string EntityId { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Action { get; set; } = string.Empty; // Create, Update, Delete

    [Required]
    public string Changes { get; set; } = "{}"; // JSON string

    [Required]
    public int PerformedByUserId { get; set; }
    public User? PerformedBy { get; set; }

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
