using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities.ProjectManagement;

/// <summary>
/// Represents a member of a project team.
/// </summary>
public class PMProjectMember
{
    public int Id { get; set; }

    [Required]
    public int ProjectId { get; set; }
    public PMProject? Project { get; set; }

    [Required]
    public int UserId { get; set; }
    public User? User { get; set; }

    /// <summary>
    /// Optional role within the project (e.g., "Developer", "Designer", "Stakeholder").
    /// </summary>
    [MaxLength(100)]
    public string? ProjectRole { get; set; }

    [Required]
    public DateTime CreatedAt { get; set; }
}
