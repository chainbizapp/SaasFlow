using LeaveFlow.Core.Entities;
using LeaveFlow.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CompanyController : CompanyScopedController
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    public CompanyController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }

    /// <summary>
    /// Get current company details
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<CompanyDetailsDto>> GetCompanyDetails()
    {
        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        return Ok(new CompanyDetailsDto
        {
            Id = company.Id,
            Name = company.Name,
            Address = company.Address,
            ContactName = company.ContactName,
            Phone = company.Phone,
            Description = company.Description,
            LogoUrl = company.LogoUrl
        });
    }

    /// <summary>
    /// Update company details (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPut]
    public async Task<ActionResult> UpdateCompanyDetails([FromBody] UpdateCompanyRequest request)
    {
        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        if (!string.IsNullOrWhiteSpace(request.Name))
            company.Name = request.Name;

        company.Address = request.Address;
        company.ContactName = request.ContactName;
        company.Phone = request.Phone;
        company.Description = request.Description;

        await _context.SaveChangesAsync();
        return Ok();
    }

    /// <summary>
    /// Upload company logo (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPost("logo")]
    public async Task<ActionResult<UploadLogoResponse>> UploadLogo(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest("No file uploaded");

        // Validate file type
        var allowedTypes = new[] { "image/jpeg", "image/png", "image/gif", "image/webp" };
        if (!allowedTypes.Contains(file.ContentType))
            return BadRequest("Invalid file type. Allowed: JPEG, PNG, GIF, WebP");

        // Limit file size (2MB)
        if (file.Length > 2 * 1024 * 1024)
            return BadRequest("File size must be less than 2MB");

        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        // Create uploads directory if not exists
        var uploadsDir = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads", "logos");
        Directory.CreateDirectory(uploadsDir);

        // Generate unique filename
        var extension = Path.GetExtension(file.FileName);
        var fileName = $"company_{CurrentCompanyId}_{Guid.NewGuid():N}{extension}";
        var filePath = Path.Combine(uploadsDir, fileName);

        // Delete old logo if exists
        if (!string.IsNullOrEmpty(company.LogoUrl))
        {
            var oldPath = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), company.LogoUrl.TrimStart('/'));
            if (System.IO.File.Exists(oldPath))
                System.IO.File.Delete(oldPath);
        }

        // Save new logo
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Update company
        company.LogoUrl = $"/uploads/logos/{fileName}";
        await _context.SaveChangesAsync();

        return Ok(new UploadLogoResponse { LogoUrl = company.LogoUrl });
    }

    /// <summary>
    /// Delete company logo (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete("logo")]
    public async Task<ActionResult> DeleteLogo()
    {
        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        if (!string.IsNullOrEmpty(company.LogoUrl))
        {
            var filePath = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), company.LogoUrl.TrimStart('/'));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }

        company.LogoUrl = null;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}

public class CompanyDetailsDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? ContactName { get; set; }
    public string? Phone { get; set; }
    public string? Description { get; set; }
    public string? LogoUrl { get; set; }
}

public class UpdateCompanyRequest
{
    public string? Name { get; set; }
    public string? Address { get; set; }
    public string? ContactName { get; set; }
    public string? Phone { get; set; }
    public string? Description { get; set; }
}

public class UploadLogoResponse
{
    public string LogoUrl { get; set; } = string.Empty;
}
