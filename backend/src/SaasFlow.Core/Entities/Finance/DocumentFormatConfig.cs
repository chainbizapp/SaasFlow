using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.Finance;

/// <summary>
/// Defines the document numbering format for a specific document type within a company.
/// </summary>
public class DocumentFormatConfig
{
    public int Id { get; set; }

    public int CompanyId { get; set; }

    public FinanceDocumentType DocumentType { get; set; }

    [MaxLength(10)]
    public string Prefix { get; set; } = string.Empty;

    /// <summary>
    /// Date format pattern (e.g., "yyyy", "yyyyMM", "yyMM", or empty for no date)
    /// </summary>
    [MaxLength(10)]
    public string DateFormat { get; set; } = "yyyy";

    /// <summary>
    /// Number of digits for the running number (e.g., 4 means 0001)
    /// </summary>
    public int RunningLength { get; set; } = 4;

    /// <summary>
    /// Separation character (e.g., "-", "/")
    /// </summary>
    [MaxLength(5)]
    public string Separator { get; set; } = "-";

    // Navigation
    public Company Company { get; set; } = null!;
}
