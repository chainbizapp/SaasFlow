using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Finance;

/// <summary>
/// Tracks document numbering sequences per company, document type, and year.
/// Format: PREFIX-YYYY-NNNN (e.g., INV-2026-0001)
/// </summary>
public class DocumentSequence
{
    public int Id { get; set; }
    
    /// <summary>Company this sequence belongs to</summary>
    public int CompanyId { get; set; }
    
    /// <summary>Type of document (Invoice, Receipt, Bill, etc.)</summary>
    public FinanceDocumentType DocumentType { get; set; }
    
    /// <summary>Calendar year for this sequence</summary>
    public int Year { get; set; }
    
    /// <summary>Prefix for document numbers (e.g., "INV", "RCP", "BILL")</summary>
    [Required]
    [MaxLength(10)]
    public string Prefix { get; set; } = string.Empty;
    
    /// <summary>Last used sequence number</summary>
    public int LastNumber { get; set; } = 0;
    
    /// <summary>Row version for optimistic concurrency</summary>
    [Timestamp]
    public byte[]? RowVersion { get; set; }
    
    // Navigation
    public Company Company { get; set; } = null!;
    
    /// <summary>
    /// Generates the next document number and increments the sequence.
    /// Must be called within a transaction to prevent duplicates.
    /// </summary>
    public string GetNextNumber()
    {
        LastNumber++;
        return $"{Prefix}-{Year}-{LastNumber:D4}";
    }
}
