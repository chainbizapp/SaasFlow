using SaasFlow.Core.Entities.Sales;

namespace SaasFlow.Core.Interfaces;

/// <summary>
/// Service interface for generating Quotation PDFs
/// </summary>
public interface IQuotationPdfService
{
    /// <summary>
    /// Generate PDF document for a quotation
    /// </summary>
    Task<byte[]> GenerateAsync(Quotation quotation);
    
    /// <summary>
    /// Generate PDF document with Thai language support
    /// </summary>
    Task<byte[]> GenerateThaiAsync(Quotation quotation);
}
