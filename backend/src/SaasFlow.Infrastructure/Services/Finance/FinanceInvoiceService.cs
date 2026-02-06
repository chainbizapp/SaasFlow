using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces.Finance;
using SaasFlow.Core.Entities.Sales;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Infrastructure.Services.Finance;

public class FinanceInvoiceService : IFinanceInvoiceService
{
    private readonly AppDbContext _context;
    private readonly IDocumentSequenceService _sequenceService;
    private readonly ITaxCalculationService _taxService;
    private readonly IJournalEntryService _journalEntryService;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public FinanceInvoiceService(
        AppDbContext context,
        IDocumentSequenceService sequenceService,
        ITaxCalculationService taxService,
        IJournalEntryService journalEntryService,
        ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _sequenceService = sequenceService;
        _taxService = taxService;
        _journalEntryService = journalEntryService;
        _companyAccessor = companyAccessor;
    }

    public async Task<FinanceInvoice> CreateAsync(FinanceInvoice invoice)
    {
        // 1. Generate Invoice Number
        invoice.CompanyId = _companyAccessor.CompanyId;
        invoice.InvoiceNumber = await _sequenceService.GetNextNumberAsync(
            invoice.CompanyId, 
            FinanceDocumentType.Invoice, 
            invoice.IssueDate);

        // 2. Validate/Recalculate Totals (Backend source of truth)
        CalculateTotals(invoice);

        invoice.Status = DocumentStatus.Draft;
        invoice.CreatedAt = DateTime.UtcNow;
        
        _context.FinanceInvoices.Add(invoice);
        await _context.SaveChangesAsync();
        
        return invoice;
    }

    public async Task<FinanceInvoice> CreateFromQuotationAsync(int quotationId, int creatorId, int? milestoneId = null)
    {
        var quotation = await _context.Quotations
            .Include(q => q.LineItems)
            .Include(q => q.PaymentMilestones)
            .Include(q => q.Customer)
            .Include(q => q.CreatedBy)
            .FirstOrDefaultAsync(q => q.Id == quotationId);

        if (quotation == null) throw new KeyNotFoundException("Quotation not found");

        var company = await _context.Companies.FindAsync(quotation.CompanyId);
        var defaultNotes = company?.DefaultInvoiceNotes;

        var invoice = new FinanceInvoice
        {
            CompanyId = quotation.CompanyId,
            CustomerId = quotation.CustomerId,
            QuotationId = quotation.Id,
            ReferenceNo = "(" + quotation.QuotationNo + ") " + quotation.ProjectName,
            ContactName = quotation.SalesPersonName ?? quotation.SupplierAuthorizedName,
            ContactEmail = quotation.SalesPersonEmail ?? quotation.CreatedBy?.Email,
            ContactPhone = quotation.SalesPersonPhone,
            IssueDate = DateTime.UtcNow,
            CreatedById = creatorId,
            CreatedAt = DateTime.UtcNow,
            Status = DocumentStatus.Draft,
            TermsAndConditions = quotation.TermsAndConditions, // Keep Quotation T&C as per business logic usually, or override? Usually Quotation T&C prevails for that deal.
            VatRate = quotation.VatRate * 100, // Quotation uses 0.07, Finance uses 7.00
            VatMode = VatMode.Exclusive, 
            WhtRate = (quotation.WithholdingTaxRate ?? 0) * 100 
        };

        // Determine Line Items
        if (milestoneId.HasValue)
        {
            // Partial Invoice from Milestone
            var milestone = quotation.PaymentMilestones.FirstOrDefault(m => m.Id == milestoneId.Value);
            if (milestone == null) throw new KeyNotFoundException("Milestone not found");

            // var notePrefix = !string.IsNullOrEmpty(defaultNotes) ? defaultNotes + "\n\n" : "";
            if (!string.IsNullOrEmpty(defaultNotes))
            {
                invoice.Notes = $"{defaultNotes}";
            }
            else
            {
                invoice.Notes = $"Invoice for milestone: {milestone.MilestoneCode} - {milestone.Description}";
            }
            invoice.DueDate = milestone.TargetDate ?? DateTime.UtcNow.AddDays(30);
            
            var milestoneAmount = quotation.Subtotal * (milestone.PaymentPercentage / 100m);
            var lineDescription = milestone.Description + "\n";
            foreach (var qItem in quotation.LineItems)
            {
                    lineDescription += qItem.Description;
            }

                invoice.LineItems.Add(new FinanceInvoiceLineItem
                {
                    Description = $"{lineDescription}",
                    ItemCode = "MILESTONE",
                    Quantity = 1,
                    Unit = "Term",
                    UnitPrice = milestoneAmount,
                    DiscountValue = 0
                 });
        }
        else
        {
            // Full Invoice
            var notePrefix = !string.IsNullOrEmpty(defaultNotes) ? defaultNotes + "\n\n" : "";
            invoice.Notes = $"{notePrefix}Invoice from Quotation: {quotation.QuotationNo}";
            invoice.DueDate = DateTime.UtcNow.AddDays(7);

            foreach (var qItem in quotation.LineItems)
            {
                if (qItem.IsSectionHeader) continue; 

                invoice.LineItems.Add(new FinanceInvoiceLineItem
                {
                     Description = qItem.Description,
                     ItemCode = qItem.CatalogItemId?.ToString(),
                     Quantity = qItem.Quantity ?? 0,
                     Unit = qItem.Unit,
                     UnitPrice = qItem.UnitPrice ?? 0,
                     DiscountValue = qItem.LineDiscountValue ?? 0,
                });
            }
        }

        return await CreateAsync(invoice);
    }

    public async Task<FinanceInvoice?> GetByIdAsync(int id)
    {
        return await _context.FinanceInvoices
            .Include(i => i.Company)
            .Include(i => i.LineItems)
            .Include(i => i.Customer)
            .Include(i => i.ReceiptAllocations)
            .FirstOrDefaultAsync(i => i.Id == id);
    }

    public async Task<IEnumerable<FinanceInvoice>> GetListAsync(DocumentStatus? status = null, int? customerId = null)
    {
        var query = _context.FinanceInvoices
            .Include(i => i.Customer)
            .Where(i => i.CompanyId == _companyAccessor.CompanyId);
            
        if (status.HasValue)
        {
            query = query.Where(i => i.Status == status.Value);
        }
        
        if (customerId.HasValue)
        {
            query = query.Where(i => i.CustomerId == customerId.Value);
        }
        
        return await query.OrderByDescending(i => i.InvoiceNumber).ToListAsync();
    }

    public async Task<FinanceInvoice> UpdateAsync(FinanceInvoice invoice)
    {
        var existing = await GetByIdAsync(invoice.Id);
        if (existing == null) throw new KeyNotFoundException("Invoice not found");
        
        if (existing.Status != DocumentStatus.Draft && existing.Status != DocumentStatus.PendingApproval)
        {
             throw new InvalidOperationException("Cannot update invoice in current status");
        }

        // Update fields
        existing.IssueDate = invoice.IssueDate;
        existing.DueDate = invoice.DueDate;
        existing.Notes = invoice.Notes;
        existing.TermsAndConditions = invoice.TermsAndConditions;
        existing.ContactName = invoice.ContactName;
        existing.ContactPhone = invoice.ContactPhone;
        existing.ContactEmail = invoice.ContactEmail;
        existing.ReferenceNo = invoice.ReferenceNo;
        existing.PoNumber = invoice.PoNumber;
        existing.CustomerId = invoice.CustomerId;
        existing.VatRate = invoice.VatRate;
        existing.VatMode = invoice.VatMode;
        existing.WhtRate = invoice.WhtRate;
        
        existing.UpdatedById = invoice.UpdatedById;
        existing.UpdatedAt = DateTime.UtcNow;

        // Update Line Items (Full replace approach for simplicity in MVP)
        _context.FinanceInvoiceLineItems.RemoveRange(existing.LineItems);
        existing.LineItems = invoice.LineItems;

        CalculateTotals(existing);
        
        await _context.SaveChangesAsync();
        return existing;
    }

    public async Task UpdateStatusAsync(int id, DocumentStatus status, int userId)
    {
        var invoice = await _context.FinanceInvoices.FindAsync(id);
        if (invoice == null) throw new KeyNotFoundException("Invoice not found");

        invoice.Status = status;
        Console.WriteLine($"[DEBUG] Service updating Invoice {id} to status {status} (Int: {(int)status})");
        invoice.UpdatedById = userId;
        invoice.UpdatedAt = DateTime.UtcNow;
        
        if (status == DocumentStatus.Approved)
        {
            invoice.ApprovedById = userId;
            invoice.ApprovedAt = DateTime.UtcNow;

            // Auto-Generate JE
            await GenerateJournalEntryAsync(invoice, userId);
        }

        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
         var invoice = await _context.FinanceInvoices.FindAsync(id);
         if (invoice == null) return;
         
         // Hard delete only if draft, else Soft Delete / Cancel
         if (invoice.Status == DocumentStatus.Draft)
         {
             _context.FinanceInvoices.Remove(invoice);
         }
         else
         {
             invoice.Status = DocumentStatus.Cancelled;
         }
         await _context.SaveChangesAsync();
    }

    public async Task UpdatePoDocumentAsync(int id, string? path, string? poNumber = null)
    {
        var invoice = await _context.FinanceInvoices.FindAsync(id);
        if (invoice == null) throw new KeyNotFoundException("Invoice not found");
        
        // Allow updating PO document at any stage (except maybe Cancelled?)
        // For now, allow all.
        if (path != null) 
        {
            invoice.PoDocumentPath = path;
        }

        if (poNumber != null)
        {
             invoice.PoNumber = poNumber;
        }

        invoice.UpdatedAt = DateTime.UtcNow;
        // invoice.UpdatedById = ... (if we had userId passed)
        
        await _context.SaveChangesAsync();
    }

    private void CalculateTotals(FinanceInvoice invoice)
    {
        invoice.Subtotal = 0;
        foreach (var item in invoice.LineItems)
        {
            item.LineTotal = item.Quantity * item.UnitPrice - item.DiscountValue;
            invoice.Subtotal += item.LineTotal;
        }
        
        invoice.DiscountValue = 0; // Global discount not in line items yet

        // Tax Calculation
        var taxResult = _taxService.CalculateAll(invoice.Subtotal, invoice.VatRate, invoice.VatMode, invoice.WhtRate);
        
        invoice.VatAmount = taxResult.VatAmount;
        invoice.TotalBeforeVat = invoice.VatMode == VatMode.Inclusive ? (invoice.Subtotal - invoice.VatAmount) : invoice.Subtotal;
        invoice.GrandTotal = taxResult.TotalAmount; // Net + VAT
        invoice.WhtAmount = taxResult.WhtAmount;
        invoice.RemainingAmount = invoice.GrandTotal - invoice.PaidAmount;
    }

    private async Task GenerateJournalEntryAsync(FinanceInvoice invoice, int userId)
    {
         // Load accounts (MVP: Hardcoded codes, should be settings)
         // 1100: AR, 4100: Sales Revenue, 2130: Output VAT
         var arAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "1100" && a.CompanyId == invoice.CompanyId);
         var revenueAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "4100" && a.CompanyId == invoice.CompanyId);
         var vatAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "2130" && a.CompanyId == invoice.CompanyId); 

         if (arAccount == null || revenueAccount == null) return;
         
         var lines = new List<JournalEntryLineDto>();
         
         // Dr AR (Grand Total)
         lines.Add(new JournalEntryLineDto {
             AccountId = arAccount.Id,
             Debit = invoice.GrandTotal,
             Credit = 0,
             Description = $"Invoice #{invoice.InvoiceNumber}"
         });
         
         // Cr Revenue (Total Before VAT)
         lines.Add(new JournalEntryLineDto {
             AccountId = revenueAccount.Id,
             Debit = 0,
             Credit = invoice.TotalBeforeVat,
             Description = $"Revenue - {invoice.InvoiceNumber}"
         });
         
         // Cr VAT (VAT Amount)
         if (invoice.VatAmount > 0 && vatAccount != null) {
              lines.Add(new JournalEntryLineDto {
                 AccountId = vatAccount.Id,
                 Debit = 0,
                 Credit = invoice.VatAmount,
                 Description = $"VAT Output - {invoice.InvoiceNumber}"
              });
         }
         
         var je = new JournalEntryDto {
             Date = invoice.IssueDate,
             Description = $"Invoice #{invoice.InvoiceNumber} - {invoice.Customer?.CompanyName}",
             Reference = invoice.ReferenceNo,
             SourceType = JournalSourceType.Invoice,
             SourceDocumentId = invoice.Id,
             Lines = lines
         };
         
         await _journalEntryService.CreateSystemEntryAsync(je, userId);
    }
}
