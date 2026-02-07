using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;
using SaasFlow.Infrastructure.Data;

namespace SaasFlow.Api.Controllers.Finance;

[Authorize(Roles = "Admin,FinanceManager")]
[ApiController]
[Route("api/finance/document-settings")]
public class DocumentSettingsController : CompanyScopedController
{
    private readonly AppDbContext _context;

    public DocumentSettingsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<DocumentSettingDto>>> GetSettings()
    {
        var configs = await _context.DocumentFormatConfigs
            .Where(c => c.CompanyId == CurrentCompanyId)
            .ToListAsync();

        // Default set of types we want to expose settings for
        var types = new[] 
        { 
            FinanceDocumentType.Quotation, 
            FinanceDocumentType.Invoice, 
            FinanceDocumentType.Receipt, 
            FinanceDocumentType.TaxInvoice, 
            FinanceDocumentType.Bill, 
            FinanceDocumentType.PaymentVoucher 
        };

        var result = new List<DocumentSettingDto>();

        foreach (var type in types)
        {
            var existing = configs.FirstOrDefault(c => c.DocumentType == type);
            if (existing != null)
            {
                result.Add(new DocumentSettingDto
                {
                    DocumentType = existing.DocumentType,
                    Prefix = existing.Prefix,
                    DateFormat = existing.DateFormat,
                    RunningLength = existing.RunningLength,
                    Separator = existing.Separator
                });
            }
            else
            {
                // Return default expected values if not configured
                result.Add(new DocumentSettingDto
                {
                    DocumentType = type,
                    Prefix = GetDefaultPrefix(type),
                    DateFormat = "yyyyMM",
                    RunningLength = 4,
                    Separator = "-"
                });
            }
        }
        
        return Ok(result);
    }

    [HttpPut]
    public async Task<ActionResult> UpdateSettings([FromBody] UpdateDocumentSettingsRequest request)
    {
        foreach (var setting in request.Settings)
        {
            var config = await _context.DocumentFormatConfigs
                .FirstOrDefaultAsync(c => c.CompanyId == CurrentCompanyId && c.DocumentType == setting.DocumentType);

            if (config == null)
            {
                config = new DocumentFormatConfig
                {
                    CompanyId = CurrentCompanyId,
                    DocumentType = setting.DocumentType
                };
                _context.DocumentFormatConfigs.Add(config);
            }

            config.Prefix = setting.Prefix;
            config.DateFormat = setting.DateFormat;
            config.RunningLength = setting.RunningLength;
            config.Separator = setting.Separator;
        }

        await _context.SaveChangesAsync();
        return Ok();
    }

    private string GetDefaultPrefix(FinanceDocumentType type)
    {
        return type switch
        {
            FinanceDocumentType.Quotation => "QT",
            FinanceDocumentType.Invoice => "INV",
            FinanceDocumentType.Receipt => "RCP",
            FinanceDocumentType.TaxInvoice => "TAX",
            FinanceDocumentType.Bill => "BILL",
            FinanceDocumentType.PaymentVoucher => "PV",
            _ => "DOC"
        };
    }
}
