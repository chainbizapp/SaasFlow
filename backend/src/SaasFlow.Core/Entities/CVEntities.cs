using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities;

#region EmployeeCV

/// <summary>
/// Main container for the employee's CV / Resume profile. One per employee.
/// </summary>
public class EmployeeCV
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    /// <summary>
    /// Professional headline (e.g., "Senior Web Developer")
    /// </summary>
    [MaxLength(200)]
    public string? Title { get; set; }
    
    /// <summary>
    /// Professional summary / objective text
    /// </summary>
    [MaxLength(2000)]
    public string? Summary { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public ICollection<CVExperience> Experiences { get; set; } = new List<CVExperience>();
    public ICollection<CVSkill> Skills { get; set; } = new List<CVSkill>();
    public ICollection<CVEducation> Educations { get; set; } = new List<CVEducation>();
    public ICollection<CVLanguage> Languages { get; set; } = new List<CVLanguage>();
}

#endregion

#region CVExperience

/// <summary>
/// Professional work history entry
/// </summary>
public class CVExperience
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeCVId { get; set; }
    public EmployeeCV? EmployeeCV { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Company { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(200)]
    public string Position { get; set; } = string.Empty;
    
    [Required]
    public DateTime StartDate { get; set; }
    
    /// <summary>
    /// Null means "Present" (currently working here)
    /// </summary>
    public DateTime? EndDate { get; set; }
    
    [MaxLength(200)]
    public string? Location { get; set; }
    
    /// <summary>
    /// Description of roles, responsibilities, and projects (multi-line text)
    /// </summary>
    [MaxLength(4000)]
    public string? Description { get; set; }
    
    /// <summary>
    /// Order index for display (lower = first)
    /// </summary>
    public int OrderIndex { get; set; } = 0;
}

#endregion

#region CVSkill

/// <summary>
/// Skill entry with category (e.g., Frontend: Angular)
/// </summary>
public class CVSkill
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeCVId { get; set; }
    public EmployeeCV? EmployeeCV { get; set; }
    
    /// <summary>
    /// Category grouping (e.g., "Frontend", "Backend", "Database", "DevOps", "Programming")
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string Category { get; set; } = string.Empty;
    
    /// <summary>
    /// Skill name (e.g., "Angular", ".NET", "PostgreSQL")
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
}

#endregion

#region CVEducation

/// <summary>
/// Academic background entry
/// </summary>
public class CVEducation
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeCVId { get; set; }
    public EmployeeCV? EmployeeCV { get; set; }
    
    /// <summary>
    /// University / School name
    /// </summary>
    [Required]
    [MaxLength(300)]
    public string Institution { get; set; } = string.Empty;
    
    /// <summary>
    /// Degree / Certificate name
    /// </summary>
    [Required]
    [MaxLength(300)]
    public string Degree { get; set; } = string.Empty;
    
    /// <summary>
    /// Graduation year or period (e.g., "2022", "2018-2022")
    /// </summary>
    [MaxLength(50)]
    public string? Year { get; set; }
    
    /// <summary>
    /// Order index for display (lower = first)
    /// </summary>
    public int OrderIndex { get; set; } = 0;
}

#endregion

#region CVLanguage

/// <summary>
/// Language proficiency entry
/// </summary>
public class CVLanguage
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeCVId { get; set; }
    public EmployeeCV? EmployeeCV { get; set; }
    
    /// <summary>
    /// Language name (e.g., "English", "Thai")
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    /// <summary>
    /// Proficiency level (e.g., "Native", "Professional Working Proficiency", "Fluent")
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string Level { get; set; } = string.Empty;
}

#endregion
