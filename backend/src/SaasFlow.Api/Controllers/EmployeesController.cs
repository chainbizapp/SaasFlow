using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace SaasFlow.Api.Controllers;

[ApiController]
[Route("api/hr/employees")]
[Authorize(Policy = "HRAdmin")]
public class EmployeesController : ControllerBase
{
    private readonly IEmployeeService _employeeService;
    private readonly IWebHostEnvironment _environment;

    public EmployeesController(IEmployeeService employeeService, IWebHostEnvironment environment)
    {
        _employeeService = employeeService;
        _environment = environment;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);
    private int GetUserId() => int.Parse(User.FindFirstValue("userId")!);

    // GET /api/hr/employees
    [HttpGet]
    public async Task<ActionResult<PagedResultDto<EmployeeListDto>>> GetAll([FromQuery] EmployeeFilterRequest request)
    {
        var companyId = GetCompanyId();
        var filter = new Core.Interfaces.EmployeeListFilter(
            request.Search,
            request.DepartmentId,
            request.Status,
            request.IncludeInactive ?? false,
            request.Page ?? 1,
            request.PageSize ?? 25,
            request.SortBy ?? "Name",
            request.SortDir ?? "Asc"
        );

        var result = await _employeeService.GetAllAsync(companyId, filter);

        return Ok(new PagedResultDto<EmployeeListDto>
        {
            Items = result.Items.Select(MapToListDto).ToList(),
            TotalCount = result.TotalCount,
            Page = result.Page,
            PageSize = result.PageSize,
            TotalPages = result.TotalPages
        });
    }

    // GET /api/hr/employees/export
    [HttpGet("export")]
    public async Task<IActionResult> Export([FromQuery] EmployeeFilterRequest request)
    {
        var companyId = GetCompanyId();
        var filter = new Core.Interfaces.EmployeeListFilter(
            request.Search,
            request.DepartmentId,
            request.Status,
            request.IncludeInactive ?? false,
            1,
            int.MaxValue,
            request.SortBy ?? "Name",
            request.SortDir ?? "Asc"
        );

        var fileContent = await _employeeService.ExportToExcelAsync(companyId, filter);
        return File(fileContent, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"Employees_{DateTime.Now:yyyyMMddHHmmss}.xlsx");
    }

    // GET /api/hr/employees/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<EmployeeDetailDto>> GetById(int id)
    {
        var companyId = GetCompanyId();
        var employee = await _employeeService.GetByIdAsync(id, companyId);
        
        if (employee == null)
            return NotFound();

        return Ok(MapToDetailDto(employee));
    }

    // GET /api/hr/employees/next-code
    [HttpGet("next-code")]
    public async Task<ActionResult<NextCodeResponse>> GetNextCode()
    {
        var companyId = GetCompanyId();
        var nextCode = await _employeeService.GetNextEmployeeCodeAsync(companyId);
        return Ok(new NextCodeResponse { NextCode = nextCode });
    }

    // GET /api/hr/employees/org-chart
    [HttpGet("org-chart")]
    public async Task<ActionResult<IEnumerable<EmployeeOrgNodeDto>>> GetOrgChart()
    {
        var companyId = GetCompanyId();
        var chart = await _employeeService.GetOrgChartAsync(companyId);
        return Ok(chart);
    }

    // POST /api/hr/employees
    [HttpPost]
    public async Task<ActionResult<EmployeeListDto>> Create([FromBody] CreateEmployeeRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            var employee = await _employeeService.CreateAsync(companyId, new EmployeeCreateDto(
                request.FullName,
                request.Email,
                request.HireDate,
                request.EmploymentType,
                request.EmployeeCode,
                request.Phone,
                request.DateOfBirth,
                request.Gender,
                request.Address,
                request.DepartmentId,
                request.JobTitle,
                request.JobGrade,
                request.ManagerId,
                request.WorkScheduleId,
                request.RegisteredAddress,
                request.FirstNameEn,
                request.LastNameEn,
                request.FirstNameTh,
                request.LastNameTh,
                request.ThaiCitizenId,
                request.PassportNumber,
                request.PassportExpiry,
                request.Nationality,
                request.MaritalStatus,
                request.ProbationEndDate,
                request.CustomValues
            ), userId);

            // Reload with navigation properties
            var loaded = await _employeeService.GetByIdAsync(employee.Id, companyId);
            return CreatedAtAction(nameof(GetById), new { id = employee.Id }, MapToListDto(loaded!));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT /api/hr/employees/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult<EmployeeListDto>> Update(int id, [FromBody] UpdateEmployeeRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            var employee = await _employeeService.UpdateAsync(id, companyId, new EmployeeUpdateDto(
                request.FullName,
                request.Email,
                request.Phone,
                request.DateOfBirth,
                request.Gender,
                request.Address,
                request.DepartmentId,
                request.JobTitle,
                request.JobGrade,
                request.EmploymentType,
                request.Status,
                request.ManagerId,
                request.WorkScheduleId,
                request.RegisteredAddress,
                request.FirstNameEn,
                request.LastNameEn,
                request.FirstNameTh,
                request.LastNameTh,
                request.ThaiCitizenId,
                request.PassportNumber,
                request.PassportExpiry,
                request.Nationality,
                request.MaritalStatus,
                request.ProbationEndDate,
                request.CustomValues
            ), userId);

            var loaded = await _employeeService.GetByIdAsync(employee.Id, companyId);
            return Ok(MapToListDto(loaded!));
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // DELETE /api/hr/employees/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            await _employeeService.DeleteAsync(id, companyId, userId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST /api/hr/employees/{id}/offboard
    [HttpPost("{id}/offboard")]
    public async Task<ActionResult> Offboard(int id, [FromBody] OffboardRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            await _employeeService.OffboardAsync(id, companyId, new OffboardDto(
                request.SeparationType,
                request.LastWorkingDay,
                request.Notes
            ), userId);

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST /api/hr/employees/{id}/transition
    [HttpPost("{id}/transition")]
    public async Task<ActionResult<EmployeeListDto>> Transition(int id, [FromBody] TransitionStatusDto request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            var employee = await _employeeService.TransitionStatusAsync(id, companyId, new TransitionStatusRequest(
                request.NewStatus,
                request.Reason,
                request.EffectiveDate,
                request.ProbationEndDate
            ), userId);

            return Ok(MapToListDto(employee));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { message = "Employee not found" });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/employees/{id}/history
    [HttpGet("{id}/history")]
    public async Task<ActionResult<IEnumerable<EmploymentHistoryDto>>> GetHistory(int id)
    {
        var companyId = GetCompanyId();
        var employee = await _employeeService.GetByIdAsync(id, companyId);
        if (employee == null)
            return NotFound();

        var history = await _employeeService.GetEmploymentHistoryAsync(id, companyId);
        return Ok(history.Select(h => new EmploymentHistoryDto
        {
            Id = h.Id,
            ChangeType = h.ChangeType,
            EffectiveDate = h.EffectiveDate.ToString("yyyy-MM-dd"),
            PreviousDepartment = h.PreviousDepartment,
            NewDepartment = h.NewDepartment,
            PreviousJobTitle = h.PreviousJobTitle,
            NewJobTitle = h.NewJobTitle,
            PreviousStatus = h.PreviousStatus,
            NewStatus = h.NewStatus,
            Notes = h.Notes,
            CreatedBy = h.CreatedBy?.FullName,
            CreatedAt = h.CreatedAt.ToString("yyyy-MM-dd HH:mm")
        }));
    }

    #region Emergency Contacts

    // GET /api/hr/employees/{id}/emergency-contacts
    [HttpGet("{id}/emergency-contacts")]
    public async Task<ActionResult<IEnumerable<EmergencyContactDto>>> GetEmergencyContacts(int id)
    {
        var companyId = GetCompanyId();
        var contacts = await _employeeService.GetEmergencyContactsAsync(id, companyId);
        return Ok(contacts.Select(c => new EmergencyContactDto
        {
            Id = c.Id,
            Name = c.Name,
            Relationship = c.Relationship,
            Phone = c.Phone,
            AlternatePhone = c.AlternatePhone,
            IsPrimary = c.IsPrimary
        }));
    }

    // POST /api/hr/employees/{id}/emergency-contacts
    [HttpPost("{id}/emergency-contacts")]
    public async Task<ActionResult<EmergencyContactDto>> AddEmergencyContact(int id, [FromBody] EmergencyContactRequest request)
    {
        var companyId = GetCompanyId();

        try
        {
            var contact = await _employeeService.AddEmergencyContactAsync(id, companyId, new EmergencyContact
            {
                Name = request.Name,
                Relationship = request.Relationship,
                Phone = request.Phone,
                AlternatePhone = request.AlternatePhone,
                IsPrimary = request.IsPrimary ?? false
            });

            return CreatedAtAction(nameof(GetEmergencyContacts), new { id }, new EmergencyContactDto
            {
                Id = contact.Id,
                Name = contact.Name,
                Relationship = contact.Relationship,
                Phone = contact.Phone,
                AlternatePhone = contact.AlternatePhone,
                IsPrimary = contact.IsPrimary
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT /api/hr/employees/{employeeId}/emergency-contacts/{contactId}
    [HttpPut("{employeeId}/emergency-contacts/{contactId}")]
    public async Task<ActionResult<EmergencyContactDto>> UpdateEmergencyContact(int employeeId, int contactId, [FromBody] EmergencyContactRequest request)
    {
        var companyId = GetCompanyId();

        try
        {
            var contact = await _employeeService.UpdateEmergencyContactAsync(contactId, companyId, new EmergencyContact
            {
                Name = request.Name,
                Relationship = request.Relationship,
                Phone = request.Phone,
                AlternatePhone = request.AlternatePhone,
                IsPrimary = request.IsPrimary ?? false
            });

            return Ok(new EmergencyContactDto
            {
                Id = contact.Id,
                Name = contact.Name,
                Relationship = contact.Relationship,
                Phone = contact.Phone,
                AlternatePhone = contact.AlternatePhone,
                IsPrimary = contact.IsPrimary
            });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // DELETE /api/hr/employees/{employeeId}/emergency-contacts/{contactId}
    [HttpDelete("{employeeId}/emergency-contacts/{contactId}")]
    public async Task<ActionResult> DeleteEmergencyContact(int employeeId, int contactId)
    {
        var companyId = GetCompanyId();

        try
        {
            await _employeeService.DeleteEmergencyContactAsync(contactId, companyId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    #endregion

    #region Documents

    // GET /api/hr/employees/{id}/documents
    [HttpGet("{id}/documents")]
    public async Task<ActionResult<IEnumerable<EmployeeDocumentDto>>> GetDocuments(int id)
    {
        var companyId = GetCompanyId();
            var documents = await _employeeService.GetDocumentsAsync(id, companyId);
        return Ok(documents.Select(d => new EmployeeDocumentDto
        {
            Id = d.Id,
            DocumentType = d.DocumentType,
            FileName = d.FileName,
            MimeType = d.MimeType,
            FileSizeBytes = d.FileSizeBytes,
            ExpiryDate = d.ExpiryDate?.ToString("yyyy-MM-dd"),
            Status = d.Status.ToString(),
            Notes = d.Notes,
            DocumentRequirementId = d.DocumentRequirementId,
            DownloadUrl = $"/api/hr/employees/{id}/documents/{d.Id}/download",
            UploadedAt = d.UploadedAt.ToString("yyyy-MM-dd HH:mm")
        }));
    }

    // POST /api/hr/employees/{id}/documents
    [HttpPost("{id}/documents")]
    [RequestSizeLimit(10 * 1024 * 1024)] // 10MB limit
    public async Task<ActionResult<EmployeeDocumentDto>> UploadDocument(int id, [FromForm] DocumentUploadRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        if (request.File == null || request.File.Length == 0)
            return BadRequest(new { message = "No file provided" });

        // Validate file type
        var allowedExtensions = new[] { ".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx" };
        var extension = Path.GetExtension(request.File.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension))
            return BadRequest(new { message = $"File type not allowed. Allowed: {string.Join(", ", allowedExtensions)}" });

        // Validate file size (10MB max)
        if (request.File.Length > 10 * 1024 * 1024)
            return BadRequest(new { message = "File size exceeds 10MB limit" });

        try
        {
            // Create upload directory
            // Create upload directory
            var webRootPath = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
            var uploadsDir = Path.Combine(webRootPath, "uploads", companyId.ToString(), "employees", id.ToString());
            Directory.CreateDirectory(uploadsDir);

            // Generate unique filename
            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadsDir, uniqueFileName);
            var relativePath = $"/uploads/{companyId}/employees/{id}/{uniqueFileName}";

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await request.File.CopyToAsync(stream);
            }

            // Parse expiry date
            DateTime? expiryDate = null;
            if (!string.IsNullOrEmpty(request.ExpiryDate) && DateTime.TryParse(request.ExpiryDate, out var parsed))
            {
                expiryDate = parsed;
            }

            // Save to database
            var document = await _employeeService.UploadDocumentAsync(
                id, companyId, request.DocumentType, request.File.FileName,
                relativePath, request.File.ContentType, request.File.Length,
                userId, expiryDate, request.Notes, request.DocumentRequirementId);

            return CreatedAtAction(nameof(GetDocuments), new { id }, new EmployeeDocumentDto
            {
                Id = document.Id,
                DocumentType = document.DocumentType,
                FileName = document.FileName,
                MimeType = document.MimeType,
                FileSizeBytes = document.FileSizeBytes,
                ExpiryDate = document.ExpiryDate?.ToString("yyyy-MM-dd"),
                Status = document.Status.ToString(),
                Notes = document.Notes,
                DocumentRequirementId = document.DocumentRequirementId,
                DownloadUrl = $"/api/hr/employees/{id}/documents/{document.Id}/download",
                UploadedAt = document.UploadedAt.ToString("yyyy-MM-dd HH:mm")
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/employees/{employeeId}/documents/{documentId}/download
    [HttpGet("{employeeId}/documents/{documentId}/download")]
    public async Task<ActionResult> DownloadDocument(int employeeId, int documentId)
    {
        var companyId = GetCompanyId();
        var documents = await _employeeService.GetDocumentsAsync(employeeId, companyId);
        var document = documents.FirstOrDefault(d => d.Id == documentId);

        if (document == null)
            return NotFound();

        var webRootPath = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        var filePath = Path.Combine(webRootPath, document.StorageReference.TrimStart('/'));
        if (!System.IO.File.Exists(filePath))
            return NotFound(new { message = "File not found on server" });

        var fileBytes = await System.IO.File.ReadAllBytesAsync(filePath);
        return File(fileBytes, document.MimeType ?? "application/octet-stream", document.FileName);
    }

    // DELETE /api/hr/employees/{employeeId}/documents/{documentId}
    [HttpDelete("{employeeId}/documents/{documentId}")]
    public async Task<ActionResult> DeleteDocument(int employeeId, int documentId)
    {
        var companyId = GetCompanyId();

        try
        {
            // Get document for file deletion
            var documents = await _employeeService.GetDocumentsAsync(employeeId, companyId);
            var document = documents.FirstOrDefault(d => d.Id == documentId);

            if (document != null)
            {
                // Delete file from disk
                var webRootPath = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
                var filePath = Path.Combine(webRootPath, document.StorageReference.TrimStart('/'));
                if (System.IO.File.Exists(filePath))
                {
                    System.IO.File.Delete(filePath);
                }
            }

            await _employeeService.DeleteDocumentAsync(documentId, companyId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    #endregion

    #region Helpers

    private static EmployeeListDto MapToListDto(Employee e)
    {
        return new EmployeeListDto
        {
            Id = e.Id,
            EmployeeCode = e.EmployeeCode,
            FullName = e.FullName,
            Email = e.Email,
            Department = e.Department?.Name,
            DepartmentId = e.DepartmentId,
            JobTitle = e.JobTitle,
            Status = e.Status,
            HireDate = e.HireDate.ToString("yyyy-MM-dd"),
            ProfilePhotoUrl = e.ProfilePhotoUrl
        };
    }

    private static EmployeeDetailDto MapToDetailDto(Employee e)
    {
        return new EmployeeDetailDto
        {
            Id = e.Id,
            EmployeeCode = e.EmployeeCode,
            FullName = e.FullName,
            Email = e.Email,
            Phone = e.Phone,
            DateOfBirth = e.DateOfBirth?.ToString("yyyy-MM-dd"),
            Gender = e.Gender,
            Address = e.Address,
            RegisteredAddress = e.RegisteredAddress,
            FirstNameEn = e.FirstNameEn,
            LastNameEn = e.LastNameEn,
            FirstNameTh = e.FirstNameTh,
            LastNameTh = e.LastNameTh,
            ThaiCitizenId = e.ThaiCitizenId,
            PassportNumber = e.PassportNumber,
            PassportExpiry = e.PassportExpiry?.ToString("yyyy-MM-dd"),
            Nationality = e.Nationality,
            MaritalStatus = e.MaritalStatus,
            ProbationEndDate = e.ProbationEndDate?.ToString("yyyy-MM-dd"),
            CustomValues = e.CustomValues.Where(cv => cv.CustomField != null).ToDictionary(
                cv => cv.CustomField!.Key,
                cv => (object?)(cv.ValueText ?? (object?)cv.ValueNumber ?? cv.ValueDate?.ToString("yyyy-MM-dd")) ?? ""
            ),
            ProfilePhotoUrl = e.ProfilePhotoUrl,
            Department = e.Department?.Name,
            DepartmentId = e.DepartmentId,
            JobTitle = e.JobTitle,
            JobGrade = e.JobGrade,
            EmploymentType = e.EmploymentType,
            Status = e.Status,
            HireDate = e.HireDate.ToString("yyyy-MM-dd"),
            TerminationDate = e.TerminationDate?.ToString("yyyy-MM-dd"),
            ManagerId = e.ManagerId,
            ManagerName = e.Manager?.FullName,
            WorkScheduleId = e.WorkScheduleId,
            WorkScheduleName = e.WorkSchedule?.Name,
            EmergencyContacts = e.EmergencyContacts.Select(c => new EmergencyContactDto
            {
                Id = c.Id,
                Name = c.Name,
                Relationship = c.Relationship,
                Phone = c.Phone,
                AlternatePhone = c.AlternatePhone,
                IsPrimary = c.IsPrimary
            }).ToList(),
            DirectReports = e.DirectReports.Select(MapToListDto).ToList()
        };
    }

    #endregion
}

#region DTOs

public class EmployeeFilterRequest
{
    public string? Search { get; set; }
    public int? DepartmentId { get; set; }
    public string? Status { get; set; }
    public bool? IncludeInactive { get; set; }
    public int? Page { get; set; }
    public int? PageSize { get; set; }
    public string? SortBy { get; set; }
    public string? SortDir { get; set; }
}

public class PagedResultDto<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}

public class EmployeeListDto
{
    public int Id { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Department { get; set; }
    public int? DepartmentId { get; set; }
    public string? JobTitle { get; set; }
    public string Status { get; set; } = string.Empty;
    public string HireDate { get; set; } = string.Empty;
    public string? ProfilePhotoUrl { get; set; }
}

public class EmployeeDetailDto : EmployeeListDto
{
    public string? Phone { get; set; }
    public string? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public string? RegisteredAddress { get; set; }
    public string? FirstNameEn { get; set; }
    public string? LastNameEn { get; set; }
    public string? FirstNameTh { get; set; }
    public string? LastNameTh { get; set; }
    public string? ThaiCitizenId { get; set; }
    public string? PassportNumber { get; set; }
    public string? PassportExpiry { get; set; }
    public string? Nationality { get; set; }
    public string? MaritalStatus { get; set; }
    public string? ProbationEndDate { get; set; }
    public Dictionary<string, object> CustomValues { get; set; } = new();
    public string? JobGrade { get; set; }
    public string EmploymentType { get; set; } = string.Empty;
    public string? TerminationDate { get; set; }
    public int? ManagerId { get; set; }
    public string? ManagerName { get; set; }
    public int? WorkScheduleId { get; set; }
    public string? WorkScheduleName { get; set; }

    public List<EmergencyContactDto> EmergencyContacts { get; set; } = new();
    public List<EmployeeListDto> DirectReports { get; set; } = new();
}

public class NextCodeResponse
{
    public string NextCode { get; set; } = string.Empty;
}

public class CreateEmployeeRequest
{
    public string? EmployeeCode { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public int? DepartmentId { get; set; }
    public string? JobTitle { get; set; }
    public string? JobGrade { get; set; }
    public DateTime HireDate { get; set; }
    public string EmploymentType { get; set; } = "FullTime";
    public int? ManagerId { get; set; }
    public int? WorkScheduleId { get; set; }
    public string? RegisteredAddress { get; set; }
    public string? FirstNameEn { get; set; }
    public string? LastNameEn { get; set; }
    public string? FirstNameTh { get; set; }
    public string? LastNameTh { get; set; }
    public string? ThaiCitizenId { get; set; }
    public string? PassportNumber { get; set; }
    public DateTime? PassportExpiry { get; set; }
    public string? Nationality { get; set; }
    public string? MaritalStatus { get; set; }
    public DateTime? ProbationEndDate { get; set; }
    public Dictionary<string, string>? CustomValues { get; set; }
}

public class UpdateEmployeeRequest
{
    public string? FullName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public int? DepartmentId { get; set; }
    public string? JobTitle { get; set; }
    public string? JobGrade { get; set; }
    public string? EmploymentType { get; set; }
    public string? Status { get; set; }
    public int? ManagerId { get; set; }
    public int? WorkScheduleId { get; set; }
    public string? RegisteredAddress { get; set; }
    public string? FirstNameEn { get; set; }
    public string? LastNameEn { get; set; }
    public string? FirstNameTh { get; set; }
    public string? LastNameTh { get; set; }
    public string? ThaiCitizenId { get; set; }
    public string? PassportNumber { get; set; }
    public DateTime? PassportExpiry { get; set; }
    public string? Nationality { get; set; }
    public string? MaritalStatus { get; set; }
    public DateTime? ProbationEndDate { get; set; }
    public Dictionary<string, string>? CustomValues { get; set; }
}

public class OffboardRequest
{
    public string SeparationType { get; set; } = string.Empty;
    public DateTime LastWorkingDay { get; set; }
    public string? Notes { get; set; }
}

public class TransitionStatusDto
{
    public string NewStatus { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public DateTime? EffectiveDate { get; set; }
    public DateTime? ProbationEndDate { get; set; }
}

public class EmergencyContactDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Relationship { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? AlternatePhone { get; set; }
    public bool IsPrimary { get; set; }
}

public class EmergencyContactRequest
{
    public string Name { get; set; } = string.Empty;
    public string Relationship { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? AlternatePhone { get; set; }
    public bool? IsPrimary { get; set; }
}

public class EmployeeDocumentDto
{
    public int Id { get; set; }
    public string DocumentType { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string? MimeType { get; set; }
    public long FileSizeBytes { get; set; }
    public string? ExpiryDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public int? DocumentRequirementId { get; set; }
    public string DownloadUrl { get; set; } = string.Empty;
    public string UploadedAt { get; set; } = string.Empty;
}

public class DocumentUploadRequest
{
    public IFormFile? File { get; set; }
    public string DocumentType { get; set; } = "Other";
    public string? ExpiryDate { get; set; }
    public string? Notes { get; set; }
    public int? DocumentRequirementId { get; set; }
}

public class EmploymentHistoryDto
{
    public int Id { get; set; }
    public string ChangeType { get; set; } = string.Empty;
    public string EffectiveDate { get; set; } = string.Empty;
    public string? PreviousDepartment { get; set; }
    public string? NewDepartment { get; set; }
    public string? PreviousJobTitle { get; set; }
    public string? NewJobTitle { get; set; }
    public string? PreviousStatus { get; set; }
    public string? NewStatus { get; set; }
    public string? Notes { get; set; }
    public string? CreatedBy { get; set; }
    public string CreatedAt { get; set; } = string.Empty;
}

#endregion
