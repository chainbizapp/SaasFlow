using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using SaasFlow.Core.Interfaces.Finance;
using SaasFlow.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace SaasFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/invoices")]
public class FinanceInvoicesController : ControllerBase
{
    private readonly IFinanceInvoiceService _invoiceService;
    private readonly IFinanceInvoicePdfService _pdfService;
    private readonly ICurrentUserService _currentUserService;

    private readonly IWebHostEnvironment _env;

    public FinanceInvoicesController(
        IFinanceInvoiceService invoiceService,
        IFinanceInvoicePdfService pdfService,
        ICurrentUserService currentUserService,
        IWebHostEnvironment env)
    {
        _invoiceService = invoiceService;
        _pdfService = pdfService;
        _currentUserService = currentUserService;
        _env = env;
    }

    // ... existing methods ...

    [HttpPost("{id}/po-document")]
    public async Task<IActionResult> UploadPoDocument(int id, IFormFile? file, [FromForm] string? poNumber)
    {
        var invoice = await _invoiceService.GetByIdAsync(id);
        if (invoice == null) return NotFound();
        if (invoice.CompanyId != _currentUserService.CompanyId) return NotFound();

        string? relativePath = null;

        if (file != null && file.Length > 0)
        {
            // 5MB limit
            if (file.Length > 5 * 1024 * 1024)
                return BadRequest("File size must be less than 5MB");
                
            var allowedTypes = new[] { "application/pdf", "image/jpeg", "image/png", "image/webp" };
            if (!allowedTypes.Contains(file.ContentType))
                return BadRequest("Invalid file type. Allowed: PDF, JPEG, PNG, WebP");

            var uploadsDir = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads", invoice.CompanyId.ToString(), "finance", "po");
            Directory.CreateDirectory(uploadsDir);

            var extension = Path.GetExtension(file.FileName);
            var fileName = $"po_{invoice.Id}_{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(uploadsDir, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            relativePath = $"/uploads/{invoice.CompanyId}/finance/po/{fileName}";
            invoice.PoDocumentPath = relativePath;
        }

        await _invoiceService.UpdatePoDocumentAsync(invoice.Id, relativePath, poNumber);

        return Ok(new { PoDocumentPath = invoice.PoDocumentPath, PoNumber = invoice.PoNumber });
    }

    [HttpDelete("{id}/po-document")]
    public async Task<IActionResult> DeletePoDocument(int id)
    {
        var invoice = await _invoiceService.GetByIdAsync(id);
        if (invoice == null) return NotFound();
        if (invoice.CompanyId != _currentUserService.CompanyId) return NotFound();

        if (!string.IsNullOrEmpty(invoice.PoDocumentPath))
        {
            var fullPath = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), invoice.PoDocumentPath.TrimStart('/'));
            if (System.IO.File.Exists(fullPath))
            {
                System.IO.File.Delete(fullPath);
            }
            
            invoice.PoDocumentPath = null;
            await _invoiceService.UpdatePoDocumentAsync(invoice.Id, null);
        }

        return NoContent();
    }


    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> GetPdf(int id)
    {
        var invoice = await _invoiceService.GetByIdAsync(id);
        if (invoice == null) return NotFound();
        if (invoice.CompanyId != _currentUserService.CompanyId) return NotFound();

        var pdfBytes = await _pdfService.GenerateAsync(invoice);
        var filename = $"Invoice_{invoice.InvoiceNumber}.pdf";
        
        // Set Content-Disposition to inline so it opens in the browser
        Response.Headers.Append("Content-Disposition", $"inline; filename=\"{filename}\"");
        return File(pdfBytes, "application/pdf");
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FinanceInvoice>>> GetList([FromQuery] DocumentStatus? status, [FromQuery] int? customerId)
    {
        var invoices = await _invoiceService.GetListAsync(status, customerId);
        return Ok(invoices);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<FinanceInvoice>> GetById(int id)
    {
        var invoice = await _invoiceService.GetByIdAsync(id);
        if (invoice == null) return NotFound();
        
        // Ensure tenant isolation
        if (invoice.CompanyId != _currentUserService.CompanyId) return NotFound(); // Or Forbidden

        return Ok(invoice);
    }

    [HttpPost]
    public async Task<ActionResult<FinanceInvoice>> Create(FinanceInvoice invoice)
    {
        var companyId = _currentUserService.CompanyId;
        var userId = int.Parse(_currentUserService.UserId ?? "0");

        invoice.CompanyId = companyId;
        invoice.CreatedById = userId;

        // Basic line item check
        if (!invoice.LineItems.Any())
        {
            return BadRequest("Invoice must have at least one line item");
        }

        var created = await _invoiceService.CreateAsync(invoice);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }
    
    [HttpPost("from-quotation/{quotationId}")]
    public async Task<ActionResult<FinanceInvoice>> CreateFromQuotation(int quotationId, [FromQuery] int? milestoneId = null)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        try
        {
            var invoice = await _invoiceService.CreateFromQuotationAsync(quotationId, userId, milestoneId);
            return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, invoice);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<FinanceInvoice>> Update(int id, FinanceInvoice invoice)
    {
        if (id != invoice.Id) return BadRequest();
        
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        invoice.UpdatedById = userId;

        try 
        {
            // Verify company access of existing invoice inside service or here
            var updated = await _invoiceService.UpdateAsync(invoice);
            return Ok(updated);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
             await _invoiceService.DeleteAsync(id);
             return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
             return BadRequest(ex.Message);
        }
    }

    [HttpPost("{id}/submit")]
    public async Task<IActionResult> Submit(int id)
    {
        await _invoiceService.UpdateStatusAsync(id, DocumentStatus.PendingApproval, int.Parse(_currentUserService.UserId ?? "0"));
        return Ok();
    }
    
    [HttpPost("{id}/approve")]
    // [Authorize(Roles = "FinanceAdmin,Approver")] // TODO: Role check
    public async Task<IActionResult> Approve(int id)
    {
        Console.WriteLine($"[DEBUG] Approving Invoice {id}");
        await _invoiceService.UpdateStatusAsync(id, DocumentStatus.Approved, int.Parse(_currentUserService.UserId ?? "0"));
        return Ok();
    }
    
    [HttpPost("{id}/reject")]
    public async Task<IActionResult> Reject(int id)
    {
        Console.WriteLine($"[DEBUG] Rejecting Invoice {id}");
        await _invoiceService.UpdateStatusAsync(id, DocumentStatus.Rejected, int.Parse(_currentUserService.UserId ?? "0"));
        return Ok();
    }
}
