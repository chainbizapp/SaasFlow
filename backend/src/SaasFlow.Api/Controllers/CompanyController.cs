using SaasFlow.Core.Entities;
using SaasFlow.Core.DTOs;
using SaasFlow.Infrastructure.Data;
using SaasFlow.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CompanyController : CompanyScopedController
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;
    private readonly IAuthService _authService;

    public CompanyController(AppDbContext context, IWebHostEnvironment env, IAuthService authService)
    {
        _context = context;
        _env = env;
        _authService = authService;
    }

    /// <summary>
    /// Get current company details
    /// </summary>
    /// <summary>
    /// Get current company details
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<CompanyDetailsDto>> GetCompanyDetails()
    {
        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        // Check if user has permission to see sensitive financial/business data
        bool hasSensitiveAccess = User.IsInRole("Admin") || 
                                 User.IsInRole("CompanyAdmin") || 
                                 User.IsInRole("Finance") || 
                                 User.IsInRole("FinanceManager") || 
                                 User.IsInRole("Sales") || 
                                 User.IsInRole("SalesManager");

        var dto = new CompanyDetailsDto
        {
            Id = company.Id,
            Name = company.Name,
            LogoUrl = company.LogoUrl,
            Description = company.Description,
            Address = company.Address,
            Phone = company.Phone
        };

        // Only include sensitive fields if the user is authorized
        if (hasSensitiveAccess)
        {
            dto.TaxId = company.TaxId;
            dto.ContactName = company.ContactName;
            dto.DefaultInvoiceNotes = company.DefaultInvoiceNotes;
            dto.DefaultQuotationTerms = company.DefaultQuotationTerms;
            dto.SignatureUrl = company.SignatureUrl;
        }

        return Ok(dto);
    }

    /// <summary>
    /// Get minimal company branding (name + logo) for sidebar/layout display.
    /// </summary>
    [HttpGet("branding")]
    public async Task<ActionResult<CompanyBrandingDto>> GetCompanyBranding()
    {
        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        return Ok(new CompanyBrandingDto
        {
            Name = company.Name,
            LogoUrl = company.LogoUrl
        });
    }

    /// <summary>
    /// Get available companies for current user (by email)
    /// </summary>
    [HttpGet("available")]
    public async Task<ActionResult<IEnumerable<CompanyDto>>> GetAvailableCompanies()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (email == null) return Unauthorized();

        var companies = await _authService.GetAvailableCompaniesAsync(email);
        return Ok(companies);
    }

    /// <summary>
    /// Switch to another company context
    /// </summary>
    [HttpPost("switch/{companyId}")]
    public async Task<ActionResult<LoginResponse>> SwitchCompany(int companyId)
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (email == null) return Unauthorized();

        try
        {
            var result = await _authService.SwitchCompanyAsync(email, companyId);
            SetTokenCookie(result.Token);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    private void SetTokenCookie(string token)
    {
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = false, // Set to false for localhost dev
            SameSite = SameSiteMode.Lax,
            Path = "/",
            Expires = DateTime.UtcNow.AddHours(8)
        };
        Response.Cookies.Append("access_token", token, cookieOptions);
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

        company.TaxId = request.TaxId;
        company.Address = request.Address;
        company.ContactName = request.ContactName;
        company.Phone = request.Phone;
        company.Description = request.Description;
        company.DefaultInvoiceNotes = request.DefaultInvoiceNotes;
        company.DefaultQuotationTerms = request.DefaultQuotationTerms;

        await _context.SaveChangesAsync();
        return Ok();
    }
    
    // ... [UploadedLogo methods omitted for brevity, they are unchanged] ...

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
        var webRootPath = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var uploadsDir = Path.Combine(webRootPath, "uploads", CurrentCompanyId.ToString(), "logos");
        Directory.CreateDirectory(uploadsDir);

        // Generate unique filename
        var extension = Path.GetExtension(file.FileName);
        var fileName = $"company_{CurrentCompanyId}_{Guid.NewGuid():N}{extension}";
        var filePath = Path.Combine(uploadsDir, fileName);

        // Delete old logo if exists
        if (!string.IsNullOrEmpty(company.LogoUrl))
        {
            var oldPath = Path.Combine(webRootPath, company.LogoUrl.TrimStart('/'));
            if (System.IO.File.Exists(oldPath))
                System.IO.File.Delete(oldPath);
        }

        // Save new logo
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Update company
        company.LogoUrl = $"/uploads/{CurrentCompanyId}/logos/{fileName}";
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
            var webRootPath = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var filePath = Path.Combine(webRootPath, company.LogoUrl.TrimStart('/'));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }

        company.LogoUrl = null;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    /// <summary>
    /// Upload company signature (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPost("signature")]
    public async Task<ActionResult<UploadSignatureResponse>> UploadSignature(IFormFile file)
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
        var webRootPath = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var uploadsDir = Path.Combine(webRootPath, "uploads", CurrentCompanyId.ToString(), "signatures");
        Directory.CreateDirectory(uploadsDir);

        // Generate unique filename
        var extension = Path.GetExtension(file.FileName);
        var fileName = $"signature_{CurrentCompanyId}_{Guid.NewGuid():N}{extension}";
        var filePath = Path.Combine(uploadsDir, fileName);

        // Delete old signature if exists
        if (!string.IsNullOrEmpty(company.SignatureUrl))
        {
            var oldPath = Path.Combine(webRootPath, company.SignatureUrl.TrimStart('/'));
            if (System.IO.File.Exists(oldPath))
                System.IO.File.Delete(oldPath);
        }

        // Save new signature
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Update company
        company.SignatureUrl = $"/uploads/{CurrentCompanyId}/signatures/{fileName}";
        await _context.SaveChangesAsync();

        return Ok(new UploadSignatureResponse { SignatureUrl = company.SignatureUrl });
    }

    /// <summary>
    /// Delete company signature (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete("signature")]
    public async Task<ActionResult> DeleteSignature()
    {
        var company = await _context.Companies.FindAsync(CurrentCompanyId);
        if (company == null) return NotFound();

        if (!string.IsNullOrEmpty(company.SignatureUrl))
        {
            var webRootPath = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var filePath = Path.Combine(webRootPath, company.SignatureUrl.TrimStart('/'));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }

        company.SignatureUrl = null;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
