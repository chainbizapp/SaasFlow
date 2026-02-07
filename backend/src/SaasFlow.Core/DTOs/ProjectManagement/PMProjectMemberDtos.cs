using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.DTOs.ProjectManagement;

/// <summary>
/// DTO for reading/returning a Project Member.
/// </summary>
public class PMProjectMemberDto
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? ProjectRole { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO for adding a new Member to a Project.
/// </summary>
public class AddPMProjectMemberDto
{
    [Required]
    public int UserId { get; set; }

    [MaxLength(50)]
    public string? ProjectRole { get; set; }
}

/// <summary>
/// DTO for updating a Member's role in a Project.
/// </summary>
public class UpdatePMProjectMemberDto
{
    [Required]
    [MaxLength(50)]
    public string ProjectRole { get; set; } = string.Empty;
}
