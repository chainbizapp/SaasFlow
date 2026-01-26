using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/payment-vouchers")]
public class PaymentVouchersController : ControllerBase
{
    private readonly IPaymentVoucherService _voucherService;
    private readonly IPaymentVoucherPdfService _pdfService;
    private readonly ICurrentUserService _currentUserService;

    public PaymentVouchersController(
        IPaymentVoucherService voucherService, 
        IPaymentVoucherPdfService pdfService,
        ICurrentUserService currentUserService)
    {
        _voucherService = voucherService;
        _pdfService = pdfService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PaymentVoucher>>> GetList([FromQuery] DocumentStatus? status, [FromQuery] int? vendorId)
    {
        var vouchers = await _voucherService.GetListAsync(status, vendorId);
        return Ok(vouchers);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PaymentVoucher>> GetById(int id)
    {
        var voucher = await _voucherService.GetByIdAsync(id);
        if (voucher == null) return NotFound();
        if (voucher.CompanyId != _currentUserService.CompanyId) return NotFound();

        return Ok(voucher);
    }

    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> GetPdf(int id)
    {
        var voucher = await _voucherService.GetByIdAsync(id);
        if (voucher == null) return NotFound();
        if (voucher.CompanyId != _currentUserService.CompanyId) return NotFound();

        var pdfBytes = await _pdfService.GenerateAsync(voucher);
        var filename = $"PV_{voucher.VoucherNumber}.pdf";
        return File(pdfBytes, "application/pdf", filename);
    }

    [HttpPost]
    public async Task<ActionResult<PaymentVoucher>> Create(PaymentVoucher voucher)
    {
        var companyId = _currentUserService.CompanyId;
        var userId = int.Parse(_currentUserService.UserId ?? "0");

        voucher.CompanyId = companyId;
        voucher.CreatedById = userId;

        if (!voucher.Allocations.Any())
        {
            return BadRequest("Payment Voucher must allocate to at least one bill");
        }

        try
        {
            var created = await _voucherService.CreateAsync(voucher);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<PaymentVoucher>> Update(int id, PaymentVoucher voucher)
    {
        if (id != voucher.Id) return BadRequest();
        
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        voucher.UpdatedById = userId;

        var existing = await _voucherService.GetByIdAsync(id);
        if (existing == null) return NotFound();
        if (existing.CompanyId != _currentUserService.CompanyId) return NotFound();

        // Prevent edit if Approved/Void
        if (existing.Status == DocumentStatus.Approved || existing.Status == DocumentStatus.Cancelled)
        {
             return BadRequest("Cannot edit approved or cancelled payment voucher");
        }

        voucher.CompanyId = existing.CompanyId;
        voucher.VoucherNumber = existing.VoucherNumber;
        voucher.CreatedById = existing.CreatedById;
        voucher.CreatedAt = existing.CreatedAt;

        try
        {
            var updated = await _voucherService.UpdateAsync(voucher);
            return Ok(updated);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromQuery] DocumentStatus status)
    {
        var voucher = await _voucherService.GetByIdAsync(id);
        if (voucher == null) return NotFound();
        if (voucher.CompanyId != _currentUserService.CompanyId) return NotFound();

        await _voucherService.UpdateStatusAsync(id, status, int.Parse(_currentUserService.UserId ?? "0"));
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var voucher = await _voucherService.GetByIdAsync(id);
        if (voucher == null) return NotFound();
        if (voucher.CompanyId != _currentUserService.CompanyId) return NotFound();

        if (voucher.Status == DocumentStatus.Approved)
        {
             // Maybe allow Cancel instead of delete?
             // DeleteAsync implements soft delete + revert.
             // We can allow "Delete" as "Voiding".
        }

        await _voucherService.DeleteAsync(id);
        return NoContent();
    }
}
