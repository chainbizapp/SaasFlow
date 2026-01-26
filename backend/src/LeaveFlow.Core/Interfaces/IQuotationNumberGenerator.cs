namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service for generating unique quotation numbers with tenant-scoped sequences
/// </summary>
public interface IQuotationNumberGenerator
{
    /// <summary>
    /// Generate the next quotation number for a company
    /// Format: QT{year}-{sequence:D5} (e.g., QT2026-00001)
    /// </summary>
    /// <param name="companyId">The tenant's company ID</param>
    /// <returns>The generated quotation number</returns>
    Task<string> GenerateAsync(int companyId);
    
    /// <summary>
    /// Preview the next quotation number without consuming it
    /// </summary>
    /// <param name="companyId">The tenant's company ID</param>
    /// <returns>Preview of the next quotation number</returns>
    Task<string> PreviewNextAsync(int companyId);
}
