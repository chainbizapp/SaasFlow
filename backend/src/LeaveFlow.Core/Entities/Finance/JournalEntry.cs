using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Entities;

namespace LeaveFlow.Core.Entities.Finance;

public class JournalEntry
{
    public int Id { get; set; }
    public int CompanyId { get; set; }

    [StringLength(20)]
    public string JournalNumber { get; set; } = string.Empty;

    public DateTime Date { get; set; }

    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    [StringLength(50)]
    public string? Reference { get; set; } // External ref

    public DocumentStatus Status { get; set; } = DocumentStatus.Draft; // Draft, Posted, Cancelled

    public JournalSourceType SourceType { get; set; } = JournalSourceType.Manual;
    
    public int? SourceDocumentId { get; set; } // ID of Invoice, Bill, etc.

    // Totals for validation (denormalized)
    public decimal TotalDebit { get; set; }
    public decimal TotalCredit { get; set; }

    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int? PostedById { get; set; }
    public DateTime? PostedAt { get; set; }

    // Navigation
    public Company Company { get; set; } = null!;
    public User CreatedBy { get; set; } = null!;
    public User? PostedBy { get; set; }
    public List<JournalEntryLine> Lines { get; set; } = new();
}
