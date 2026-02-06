using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SaasFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/receipts")]
public class ReceiptsController : ControllerBase
{
    private readonly IReceiptService _receiptService;
    private readonly IReceiptPdfService _pdfService; // Added

    public ReceiptsController(IReceiptService receiptService, IReceiptPdfService pdfService)
    {
        _receiptService = receiptService;
        _pdfService = pdfService;
    }

    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> GetPdf(int id)
    {
        var receipt = await _receiptService.GetByIdAsync(id);
        if (receipt == null) return NotFound();
        // Validation for company matching could be here if service didn't handle it
        
        var pdfBytes = await _pdfService.GenerateAsync(receipt);
        var filename = $"Receipt_{receipt.ReceiptNumber}.pdf";
        return File(pdfBytes, "application/pdf", filename);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ReceiptDto>>> GetList()
    {
        var list = await _receiptService.GetListAsync();
        return Ok(list);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ReceiptDto>> GetById(int id)
    {
        var receipt = await _receiptService.GetByIdAsync(id);
        if (receipt == null) return NotFound();
        return Ok(receipt);
    }

    [HttpPost]
    public async Task<ActionResult<ReceiptDto>> Create([FromBody] CreateReceiptRequest request)
    {
        var receipt = await _receiptService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = receipt.Id }, receipt);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ReceiptDto>> Update(int id, [FromBody] UpdateReceiptRequest request)
    {
         // Usually we validate id matches request if it was in body, but here it's purely by path.
         var receipt = await _receiptService.UpdateAsync(id, request);
         return Ok(receipt);
    }
}
