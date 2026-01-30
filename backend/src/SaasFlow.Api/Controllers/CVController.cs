using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Api.Dtos.HR;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;

namespace SaasFlow.Api.Controllers;

/// <summary>
/// API Controller for Employee CV management
/// </summary>
[ApiController]
[Route("api/employees/{employeeId}/cv")]
[Authorize]
public class CVController : CompanyScopedController
{
    private readonly ICVService _cvService;

    public CVController(ICVService cvService)
    {
        _cvService = cvService;
    }

    /// <summary>
    /// Get an employee's CV profile
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<EmployeeCVDto>> GetCV(int employeeId)
    {
        try
        {
            var cv = await _cvService.GetCVAsync(employeeId, CurrentUserId);
            return Ok(MapToDto(cv));
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }

    /// <summary>
    /// Update an employee's CV profile
    /// </summary>
    [HttpPut]
    public async Task<ActionResult<EmployeeCVDto>> UpdateCV(int employeeId, [FromBody] EmployeeCVDto dto)
    {
        try
        {
            var cv = MapToEntity(dto);
            var result = await _cvService.UpdateCVAsync(employeeId, cv, CurrentUserId);
            return Ok(MapToDto(result));
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }

    /// <summary>
    /// Download PDF version of employee's CV
    /// </summary>
    [HttpGet("pdf")]
    public async Task<IActionResult> DownloadPdf(int employeeId)
    {
        try
        {
            var pdfBytes = await _cvService.GeneratePdfAsync(employeeId, CurrentUserId);
            return File(pdfBytes, "application/pdf", $"CV_{employeeId}.pdf");
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (NotImplementedException)
        {
            return StatusCode(501, "PDF generation is not yet implemented.");
        }
    }

    #region Mapping Helpers

    private static EmployeeCVDto MapToDto(EmployeeCV entity)
    {
        return new EmployeeCVDto
        {
            Id = entity.Id,
            EmployeeId = entity.EmployeeId,
            Title = entity.Title,
            Summary = entity.Summary,
            EmployeeName = entity.Employee?.FullName,
            Email = entity.Employee?.Email,
            Phone = entity.Employee?.Phone,
            Location = entity.Employee?.Address,
            Experiences = entity.Experiences.Select(e => new CVExperienceDto
            {
                Id = e.Id,
                Company = e.Company,
                Position = e.Position,
                StartDate = e.StartDate,
                EndDate = e.EndDate,
                Location = e.Location,
                Description = e.Description,
                OrderIndex = e.OrderIndex
            }).ToList(),
            Skills = entity.Skills.Select(s => new CVSkillDto
            {
                Id = s.Id,
                Category = s.Category,
                Name = s.Name
            }).ToList(),
            Educations = entity.Educations.Select(ed => new CVEducationDto
            {
                Id = ed.Id,
                Institution = ed.Institution,
                Degree = ed.Degree,
                Year = ed.Year,
                OrderIndex = ed.OrderIndex
            }).ToList(),
            Languages = entity.Languages.Select(l => new CVLanguageDto
            {
                Id = l.Id,
                Name = l.Name,
                Level = l.Level
            }).ToList()
        };
    }

    private static EmployeeCV MapToEntity(EmployeeCVDto dto)
    {
        return new EmployeeCV
        {
            Id = dto.Id,
            EmployeeId = dto.EmployeeId,
            Title = dto.Title,
            Summary = dto.Summary,
            Experiences = dto.Experiences.Select(e => new CVExperience
            {
                Id = e.Id,
                Company = e.Company,
                Position = e.Position,
                StartDate = e.StartDate,
                EndDate = e.EndDate,
                Location = e.Location,
                Description = e.Description,
                OrderIndex = e.OrderIndex
            }).ToList(),
            Skills = dto.Skills.Select(s => new CVSkill
            {
                Id = s.Id,
                Category = s.Category,
                Name = s.Name
            }).ToList(),
            Educations = dto.Educations.Select(ed => new CVEducation
            {
                Id = ed.Id,
                Institution = ed.Institution,
                Degree = ed.Degree,
                Year = ed.Year,
                OrderIndex = ed.OrderIndex
            }).ToList(),
            Languages = dto.Languages.Select(l => new CVLanguage
            {
                Id = l.Id,
                Name = l.Name,
                Level = l.Level
            }).ToList()
        };
    }

    #endregion
}
