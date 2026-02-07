using SaasFlow.Core.Entities;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SaasFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/document-requirements")]
public class DocumentRequirementsController : ControllerBase
{
    private readonly IDocumentRequirementService _requirementService;
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;

    public DocumentRequirementsController(
        IDocumentRequirementService requirementService,
        IConfiguration configuration,
        IWebHostEnvironment environment)
    {
        _requirementService = requirementService;
        _configuration = configuration;
        _environment = environment;
    }

    private int CurrentCompanyId
    {
        get
        {
            var claim = User.FindFirst("companyId");
            return claim != null ? int.Parse(claim.Value) : 0;
        }
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<DocumentRequirement>>> GetAll(
        [FromQuery] DocumentStage? stage,
        [FromQuery] bool includeInactive = false)
    {
        var requirements = await _requirementService.GetAllAsync(CurrentCompanyId, stage, includeInactive);
        return Ok(requirements);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<DocumentRequirement>> GetById(int id)
    {
        var requirement = await _requirementService.GetByIdAsync(id, CurrentCompanyId);
        if (requirement == null) return NotFound();
        return Ok(requirement);
    }

    [HttpPost]
    public async Task<ActionResult<DocumentRequirement>> Create([FromForm] CreateRequirementRequest request)
    {
        string? templatePath = null;
        if (request.File != null)
        {
            templatePath = await SaveFileAsync(request.File);
        }

        var requirement = await _requirementService.CreateAsync(
            CurrentCompanyId,
            request.Name,
            request.Stage,
            request.IsMandatory,
            request.Description,
            templatePath);

        return CreatedAtAction(nameof(GetById), new { id = requirement.Id }, requirement);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<DocumentRequirement>> Update(int id, [FromForm] UpdateRequirementRequest request)
    {
        string? templatePath = null;
        // If file is provided, upload it (replaces old one logic handled here or service?) 
        // Service just updates fields. We should handle upload here.
        if (request.File != null)
        {
            templatePath = await SaveFileAsync(request.File);
        }
        else if (request.RemoveTemplate)
        {
             templatePath = ""; // Signal to service to clear it
        }

        try {
            var requirement = await _requirementService.UpdateAsync(
                id,
                CurrentCompanyId,
                request.Name,
                request.Stage,
                request.IsMandatory,
                request.Description,
                templatePath,
                isActive: null // Keep existing status unless explicitly exposed
            );
            return Ok(requirement);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        try
        {
            await _requirementService.DeleteAsync(id, CurrentCompanyId);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpGet("{id}/template")]
    public async Task<IActionResult> DownloadTemplate(int id)
    {
        var path = await _requirementService.GetTemplatePathAsync(id, CurrentCompanyId);
        if (string.IsNullOrEmpty(path)) return NotFound("Template not found");

        var webRootPath = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        // Handle legacy paths starting with wwwroot or new absolute paths
        var relativePath = path.StartsWith("wwwroot") ? path.Substring(7).TrimStart(Path.DirectorySeparatorChar, '/') : path.TrimStart('/');
        
        var fullPath = Path.Combine(webRootPath, relativePath);
        if (!System.IO.File.Exists(fullPath)) return NotFound("File not found on server");

        var contentType = "application/octet-stream";
        // Simple MIME type detection
        var ext = Path.GetExtension(fullPath).ToLowerInvariant();
        if (ext == ".pdf") contentType = "application/pdf";
        else if (ext == ".docx") contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

        var fileBytes = await System.IO.File.ReadAllBytesAsync(fullPath);
        return File(fileBytes, contentType, Path.GetFileName(fullPath));
    }

    private async Task<string> SaveFileAsync(IFormFile file)
    {
        // Validation
        var allowedExtensions = new[] { ".pdf", ".docx" };
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(ext))
            throw new ArgumentException("Invalid file type. Only PDF and DOCX allowed.");

        if (file.Length > 10 * 1024 * 1024) // 10MB
            throw new ArgumentException("File too large");

        var webRootPath = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        var uploadsFolder = Path.Combine(webRootPath, "uploads", CurrentCompanyId.ToString(), "templates");
        Directory.CreateDirectory(uploadsFolder);

        var uniqueFileName = $"{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        return $"/uploads/{CurrentCompanyId}/templates/{uniqueFileName}";
    }
}

public class CreateRequirementRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DocumentStage Stage { get; set; }
    public bool IsMandatory { get; set; }
    public IFormFile? File { get; set; }
}

public class UpdateRequirementRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public DocumentStage? Stage { get; set; }
    public bool? IsMandatory { get; set; }
    public IFormFile? File { get; set; }
    public bool RemoveTemplate { get; set; }
}
