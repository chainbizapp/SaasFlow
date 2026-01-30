namespace SaasFlow.Api.Dtos.HR;

/// <summary>
/// DTO for Employee CV Profile
/// </summary>
public class EmployeeCVDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string? Title { get; set; }
    public string? Summary { get; set; }
    
    public List<CVExperienceDto> Experiences { get; set; } = new();
    public List<CVSkillDto> Skills { get; set; } = new();
    public List<CVEducationDto> Educations { get; set; } = new();
    public List<CVLanguageDto> Languages { get; set; } = new();
    
    // Additional fields for display (populated from Employee)
    public string? EmployeeName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Location { get; set; }
}

/// <summary>
/// DTO for work experience entry
/// </summary>
public class CVExperienceDto
{
    public int Id { get; set; }
    public string Company { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Location { get; set; }
    public string? Description { get; set; }
    public int OrderIndex { get; set; }
}

/// <summary>
/// DTO for skill entry
/// </summary>
public class CVSkillDto
{
    public int Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}

/// <summary>
/// DTO for education entry
/// </summary>
public class CVEducationDto
{
    public int Id { get; set; }
    public string Institution { get; set; } = string.Empty;
    public string Degree { get; set; } = string.Empty;
    public string? Year { get; set; }
    public int OrderIndex { get; set; }
}

/// <summary>
/// DTO for language proficiency entry
/// </summary>
public class CVLanguageDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Level { get; set; } = string.Empty;
}
