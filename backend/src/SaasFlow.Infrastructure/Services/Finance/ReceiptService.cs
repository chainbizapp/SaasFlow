using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using SaasFlow.Core.Interfaces.Finance;
using SaasFlow.Infrastructure.Data;
using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Infrastructure.Services.Finance;

public class ReceiptService : IReceiptService
{
    private readonly AppDbContext _context;

    private readonly ICurrentUserService _currentUserService;
    private readonly IDocumentSequenceService _sequenceService;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public ReceiptService(
        AppDbContext context,
        ICurrentUserService currentUserService,
        IDocumentSequenceService sequenceService,
        IJournalEntryService journalEntryService,
        ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _currentUserService = currentUserService;
        _sequenceService = sequenceService;
        _journalEntryService = journalEntryService;
        _companyAccessor = companyAccessor;
    }

    private readonly IJournalEntryService _journalEntryService;

    public async Task<ReceiptDto> CreateAsync(CreateReceiptRequest request)
    {
        var companyId = _companyAccessor.CompanyId;
        var userId = int.Parse(_currentUserService.UserId!);

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            // 1. Validate total amount
            var totalReceived = request.Allocations.Sum(a => a.AllocatedAmount);

            // 2. Generate Receipt Number
            var receiptNo = await _sequenceService.GetNextNumberAsync(companyId, FinanceDocumentType.Receipt, request.ReceiptDate);

            // 3. Create Receipt
            var receipt = new Receipt
            {
                CompanyId = companyId,
                ReceiptNumber = receiptNo,
                ReceiptDate = request.ReceiptDate,
                ReferenceNo = request.ReferenceNo,
                PaymentMethod = request.PaymentMethod,
                Notes = request.Notes,
                BankName = request.BankName,
                BankBranch = request.BankBranch,
                ChequeDate = request.ChequeDate,
                TotalReceivedAmount = totalReceived,
                Status = DocumentStatus.Issued,
                CreatedById = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Receipts.Add(receipt);
            await _context.SaveChangesAsync();

            // 4. Process Allocations and Update Invoices
            foreach (var allocReq in request.Allocations)
            {
                var invoice = await _context.FinanceInvoices
                    .FirstOrDefaultAsync(i => i.Id == allocReq.InvoiceId && i.CompanyId == companyId);

                if (invoice == null)
                    throw new Exception($"Invoice {allocReq.InvoiceId} not found");

                if (allocReq.AllocatedAmount <= 0) continue;

                var allocation = new ReceiptAllocation
                {
                    ReceiptId = receipt.Id,
                    InvoiceId = invoice.Id,
                    AllocatedAmount = allocReq.AllocatedAmount,
                    WhtDeductedAmount = allocReq.WhtDeductedAmount
                };
                _context.ReceiptAllocations.Add(allocation);

                // Update Invoice Paid Amount
                invoice.PaidAmount += allocReq.AllocatedAmount;
                invoice.RemainingAmount = invoice.GrandTotal - invoice.WhtAmount - invoice.PaidAmount; 
                
                // Update Status
                if (invoice.RemainingAmount <= 0.01m) // Float tolerance
                {
                    invoice.Status = DocumentStatus.Paid;
                    invoice.RemainingAmount = 0;
                }
                else
                {
                    invoice.Status = DocumentStatus.PartiallyPaid;
                }
            }

            await _context.SaveChangesAsync();
            
            // Auto-Generate JE
            await GenerateJournalEntryAsync(receipt, userId);

            await transaction.CommitAsync();

            return await GetByIdAsync(receipt.Id) ?? throw new Exception("Failed to retrieve created receipt");
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<ReceiptDto> UpdateAsync(int id, UpdateReceiptRequest request)
    {
        var companyId = _companyAccessor.CompanyId;
        var userId = int.Parse(_currentUserService.UserId!);

        var receipt = await _context.Receipts
            .Include(r => r.Allocations)
            .FirstOrDefaultAsync(r => r.Id == id && r.CompanyId == companyId);

        if (receipt == null) throw new KeyNotFoundException($"Receipt {id} not found");

        receipt.ReceiptDate = request.ReceiptDate;
        receipt.ReferenceNo = request.ReferenceNo;
        receipt.PaymentMethod = request.PaymentMethod;
        receipt.Notes = request.Notes;
        receipt.BankName = request.BankName;
        receipt.BankBranch = request.BankBranch;
        receipt.ChequeDate = request.ChequeDate;

        receipt.UpdatedAt = DateTime.UtcNow;
        receipt.UpdatedById = userId;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(id) ?? throw new Exception("Failed to retrieve updated receipt");
    }

    public async Task<ReceiptDto?> GetByIdAsync(int id)
    {
        var companyId = _companyAccessor.CompanyId;
        
        var receipt = await _context.Receipts
            .Include(r => r.Company)
            .Include(r => r.Allocations)
            .ThenInclude(a => a.Invoice)
            .ThenInclude(i => i.Customer)
            .Include(r => r.Allocations)
            .ThenInclude(a => a.Invoice)
            .ThenInclude(i => i.LineItems)
            .FirstOrDefaultAsync(r => r.Id == id && r.CompanyId == companyId);

        if (receipt == null) return null;

        return MapToDto(receipt);
    }

    public async Task<List<ReceiptDto>> GetListAsync()
    {
        var companyId = _companyAccessor.CompanyId;
        
        var receipts = await _context.Receipts
            .Include(r => r.Company)
            .Include(r => r.Allocations)
            .ThenInclude(a => a.Invoice)
            .ThenInclude(i => i.Customer)
            .Include(r => r.Allocations)
            .ThenInclude(a => a.Invoice)
            .ThenInclude(i => i.LineItems)
            .Where(r => r.CompanyId == companyId)
            .OrderByDescending(r => r.ReceiptDate)
            .ThenByDescending(r => r.ReceiptNumber)
            .ToListAsync();

        return receipts.Select(MapToDto).ToList();
    }

    private static ReceiptDto MapToDto(Receipt r)
    {
        var firstInvoice = r.Allocations.FirstOrDefault()?.Invoice;
        var customer = firstInvoice?.Customer;

        return new ReceiptDto
        {
            Id = r.Id,
            ReceiptNumber = r.ReceiptNumber,
            ReceiptDate = r.ReceiptDate,
            ReferenceNo = r.ReferenceNo,
            PaymentMethod = r.PaymentMethod,
            Notes = r.Notes,
            BankName = r.BankName,
            BankBranch = r.BankBranch,
            ChequeDate = r.ChequeDate,
            TotalReceivedAmount = r.TotalReceivedAmount,
            Status = r.Status,
            Company = r.Company != null ? new ReceiptCompanyDto
            {
                Name = r.Company.Name,
                Address = r.Company.Address,
                TaxId = r.Company.TaxId,
                Phone = r.Company.Phone,
                LogoUrl = r.Company.LogoUrl,
                SignatureUrl = r.Company.SignatureUrl
            } : null,
            Customer = customer != null ? new ReceiptCustomerDto
            {
                ContactName = customer.ContactName,
                CompanyName = customer.CompanyName,
                Address = customer.Address,
                TaxId = customer.TaxId,
                ContactPhone = customer.ContactPhone,
                ContactEmail = customer.ContactEmail
            } : null,
            Allocations = r.Allocations.Select(a => new ReceiptAllocationDto
            {
                InvoiceId = a.InvoiceId,
                InvoiceNumber = a.Invoice?.InvoiceNumber ?? "",
                InvoiceDescription = a.Invoice != null && a.Invoice.LineItems.Any() 
                    ? string.Join(", ", a.Invoice.LineItems.Select(li => li.Description)) 
                    : "",
                AllocatedAmount = a.AllocatedAmount,
                WhtDeductedAmount = a.WhtDeductedAmount,
                InvoiceReferenceNo = a.Invoice?.ReferenceNo,
                InvoicePoNumber = a.Invoice?.PoNumber,
                InvoiceDueDate = a.Invoice?.DueDate,
                // Invoice VAT info
                InvoiceSubtotal = a.Invoice?.Subtotal ?? 0,
                InvoiceTotalBeforeVat = a.Invoice?.TotalBeforeVat ?? 0,
                InvoiceVatAmount = a.Invoice?.VatAmount ?? 0,
                InvoiceVatRate = a.Invoice?.VatRate ?? 0,
                InvoiceGrandTotal = a.Invoice?.GrandTotal ?? 0
            }).ToList()
        };
    }

    private async Task GenerateJournalEntryAsync(Receipt receipt, int userId)
    {
         // 1001: Bank, 1000: Cash, 1100: AR, 1300: WHT Asset
         var bankCode = receipt.PaymentMethod == PaymentMethod.Cash ? "1000" : "1001";
         
         var cashAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == bankCode && a.CompanyId == receipt.CompanyId);
         var arAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "1100" && a.CompanyId == receipt.CompanyId);
         var whtAssetAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "1300" && a.CompanyId == receipt.CompanyId);

         if (cashAccount == null || arAccount == null) return;
         
         var lines = new List<JournalEntryLineDto>();
         
         var totalWht = receipt.Allocations.Sum(a => a.WhtDeductedAmount);
         var totalAr = receipt.Allocations.Sum(a => a.AllocatedAmount + a.WhtDeductedAmount);
         var totalCash = receipt.TotalReceivedAmount;

         // Dr Bank/Cash
         lines.Add(new JournalEntryLineDto {
             AccountId = cashAccount.Id,
             Debit = totalCash,
             Credit = 0,
             Description = $"Receipt #{receipt.ReceiptNumber}"
         });
         
         // Dr WHT Asset
         if (totalWht > 0 && whtAssetAccount != null) {
              lines.Add(new JournalEntryLineDto {
                 AccountId = whtAssetAccount.Id,
                 Debit = totalWht,
                 Credit = 0,
                 Description = $"WHT Cert - {receipt.ReceiptNumber}"
              });
         }
         
         // Cr AR
         lines.Add(new JournalEntryLineDto {
             AccountId = arAccount.Id,
             Debit = 0,
             Credit = totalAr,
             Description = $"Payment from Customer"
         });
         
         var je = new JournalEntryDto {
             Date = receipt.ReceiptDate,
             Description = $"Receipt #{receipt.ReceiptNumber} via {receipt.PaymentMethod}",
             Reference = receipt.ReferenceNo,
             SourceType = JournalSourceType.Receipt,
             SourceDocumentId = receipt.Id,
             Lines = lines
         };
         
         await _journalEntryService.CreateSystemEntryAsync(je, userId);
    }
}
