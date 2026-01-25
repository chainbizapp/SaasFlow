using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IDocumentSequenceService
{
    /// <summary>
    /// Generates the next sequential document number for the specified type and company.
    /// Resets annually. Handles locking/concurrency.
    /// </summary>
    /// <param name="companyId">Company ID</param>
    /// <param name="type">Type of document</param>
    /// <param name="transactionDate">Date of document to determine sequence year</param>
    /// <returns>Formatted document number (e.g. INV-2026-0001)</returns>
    Task<string> GetNextNumberAsync(int companyId, FinanceDocumentType type, DateTime transactionDate);
    
    /// <summary>
    /// Configures or updates the prefix for a document type.
    /// </summary>
    Task SetPrefixAsync(int companyId, FinanceDocumentType type, string prefix);
}
