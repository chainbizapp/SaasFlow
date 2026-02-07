using SaasFlow.Core.DTOs.Finance;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using SaasFlow.Core.Interfaces.Finance;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System.Globalization;

namespace SaasFlow.Infrastructure.Services.Finance;

public class ReceiptPdfService : IReceiptPdfService
{
    private readonly INumberToWordsService _numberToWords;
    private readonly string _webRootPath;

    public ReceiptPdfService(INumberToWordsService numberToWords, string webRootPath)
    {
        _numberToWords = numberToWords;
        _webRootPath = webRootPath;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public Task<byte[]> GenerateAsync(ReceiptDto receipt)
    {
        var document = Document.Create(container =>
        {
            // Original
            container.Page(page => ComposePage(page, receipt, isCopy: false));
            
            // Copy
            container.Page(page => ComposePage(page, receipt, isCopy: true));
        });

        return Task.FromResult(document.GeneratePdf());
    }

    private void ComposePage(PageDescriptor page, ReceiptDto receipt, bool isCopy)
    {
        page.Size(PageSizes.A4);
        page.Margin(40);
        page.DefaultTextStyle(x => x.FontSize(10));

        page.Header().Element(c => ComposeHeader(c, receipt, isCopy));
        page.Content().Element(c => ComposeContent(c, receipt));
    }

    private void ComposeHeader(IContainer container, ReceiptDto receipt, bool isCopy)
    {
        container.Row(row =>
        {
            // Left: Company Info & Logo
            row.RelativeItem().Row(companyRow => 
            {
                // Logo
                if (!string.IsNullOrEmpty(receipt.Company?.LogoUrl))
                {
                    try 
                    {
                        var fullLogoPath = Path.Combine(_webRootPath, receipt.Company.LogoUrl.TrimStart('/'));
                        if (File.Exists(fullLogoPath))
                        {
                            companyRow.ConstantItem(60).Height(50).Image(fullLogoPath).FitArea();
                        }
                    }
                    catch { /* Ignore */ }
                }

                // Text details
                companyRow.RelativeItem().PaddingLeft(2).Column(column =>
                {
                    column.Item().Text(receipt.Company?.Name ?? "Company Name").FontSize(16).Bold().FontColor(Colors.Blue.Darken2);
                    column.Item().Text("(Head Office)").FontSize(10).Bold().FontColor(Colors.Blue.Darken2);
                    
                    if (!string.IsNullOrEmpty(receipt.Company?.Address))
                        column.Item().Text(receipt.Company.Address).FontSize(9);
                    
                    if (!string.IsNullOrEmpty(receipt.Company?.TaxId))
                         column.Item().Text($"Tax ID: {receipt.Company.TaxId}").FontSize(9);
                    
                     if (!string.IsNullOrEmpty(receipt.Company?.Phone))
                        column.Item().Text($"Phone: {receipt.Company.Phone}").FontSize(9);
                });
            });

            // Right: Receipt Details
            row.ConstantItem(200).Column(column =>
            {
                if (isCopy)
                {
                     column.Item().AlignRight().Text("COPY").FontSize(15).FontColor(Colors.Red.Medium).Bold();
                }
                column.Item().AlignRight().Text("RECEIPT").FontSize(24).Bold().FontColor(Colors.Blue.Darken2);

                column.Item().AlignRight().Text($"No: {receipt.ReceiptNumber}").FontSize(10).Bold();
                var rDate = receipt.ReceiptDate.ToLocalTime();
                
                column.Item().AlignRight().Text($"Date: {rDate.ToString("d MMMM yyyy", System.Globalization.CultureInfo.InvariantCulture)}").FontSize(9);
                column.Item().AlignRight().Text($"Status: {receipt.Status}").FontSize(9).Bold();
                

            });
        });
    }

    private void ComposeContent(IContainer container, ReceiptDto receipt)
    {
        container.Column(column =>
        {
            column.Spacing(15);
            column.Item().Height(5);
            
            // Customer Info (Received From)
            column.Item().Element(c => ComposeCustomerInfo(c, receipt));

            // Reference Info
            if (!string.IsNullOrEmpty(receipt.ReferenceNo))
            {
                column.Item().Element(c => ComposeReferenceInfo(c, receipt));
            }

            // Table
            column.Item().Element(c => ComposeTable(c, receipt));

            // Totals
            column.Item().Element(c => ComposeTotals(c, receipt));
            
            // Notes
            column.Item().Element(c => ComposeNotes(c, receipt));
            
            // Signatures
            column.Item().Element(c => ComposeSignatures(c, receipt));
        });
    }

    private void ComposeCustomerInfo(IContainer container, ReceiptDto receipt)
    {
        container.Background(Colors.Grey.Lighten4).Padding(10).Column(column =>
        {
            column.Item().Text("Received From").Bold().FontSize(11).FontColor(Colors.Blue.Darken2);
            
            column.Item().Row(row =>
            {
                row.RelativeItem().Column(subColumn =>
                {
                    if (receipt.Customer != null)
                    {
                        subColumn.Item().Text(receipt.Customer.ContactName).FontSize(9);
                        subColumn.Item().Text(receipt.Customer.CompanyName).Bold();
                        subColumn.Item().Text(receipt.Customer.Address ?? "").FontSize(9);
                        if (!string.IsNullOrEmpty(receipt.Customer.TaxId))
                            subColumn.Item().Text($"Tax ID: {receipt.Customer.TaxId}").FontSize(9);
                        
                        if (!string.IsNullOrEmpty(receipt.Customer.ContactPhone) || !string.IsNullOrEmpty(receipt.Customer.ContactEmail))
                        {
                            var contactText = string.Join(" | ", new[] { receipt.Customer.ContactPhone, receipt.Customer.ContactEmail }.Where(s => !string.IsNullOrEmpty(s)));
                            subColumn.Item().Text(contactText).FontSize(9);
                        }
                    }
                    else
                    {
                        subColumn.Item().Text("General Customer").Italic();
                    }
                });
                
                // Payment Method on the right (matching header width)
                row.ConstantItem(200).Column(subColumn => 
                {
                    subColumn.Item().Text("Invoice/Billing Note No. ").Bold().FontSize(9);
                    subColumn.Item().Text(string.Join(", ", receipt.Allocations.Select(a => a.InvoiceNumber))).FontSize(9);

                    var poNumbers = receipt.Allocations
                        .Where(a => !string.IsNullOrEmpty(a.InvoicePoNumber))
                        .Select(a => a.InvoicePoNumber!)
                        .Distinct()
                        .ToList();

                    if (poNumbers.Any())
                    {
                        subColumn.Item().PaddingTop(5).Text("PO No.").Bold().FontSize(9);
                        subColumn.Item().Text(string.Join(", ", poNumbers)).FontSize(9);
                    }

                    var dueDates = receipt.Allocations
                        .Where(a => a.InvoiceDueDate.HasValue)
                        .Select(a => a.InvoiceDueDate!.Value.ToLocalTime().ToString("d MMMM yyyy", System.Globalization.CultureInfo.InvariantCulture))
                        .Distinct()
                        .ToList();

                    if (dueDates.Any())
                    {
                        subColumn.Item().PaddingTop(5).Text("Due Date").Bold().FontSize(9);
                        subColumn.Item().Text(string.Join(", ", dueDates)).FontSize(9);
                    }
                });
            });
        });
    }

    private void ComposeReferenceInfo(IContainer container, ReceiptDto receipt)
    {
        container.Background(Colors.Blue.Lighten5).Padding(10).Row(row =>
        {
            row.ConstantItem(100).Text("Reference").Bold().FontSize(11);
            row.RelativeItem().Text(receipt.ReferenceNo);
        });
    }

    private void ComposeTable(IContainer container, ReceiptDto receipt)
    {
        container.Table(table =>
        {
            // Exact same column structure as Invoice: No., Description, Qty, Unit, Unit Price, Amount
            table.ColumnsDefinition(columns =>
            {
                columns.ConstantColumn(30);   // No.
                columns.RelativeColumn(3);    // Description
                columns.ConstantColumn(50);   // Qty
                columns.ConstantColumn(50);   // Unit
                columns.ConstantColumn(80);   // Unit Price
                columns.ConstantColumn(80);   // Amount
            });

            // Header - EXACTLY like Invoice
            table.Header(header =>
            {
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("No.").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Description").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Qty").FontColor(Colors.White).FontSize(9).AlignRight();
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Unit").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Unit Price").FontColor(Colors.White).FontSize(9).AlignRight();
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Amount").FontColor(Colors.White).FontSize(9).AlignRight();
            });

            var index = 1;
            foreach (var item in receipt.Allocations)
            {
                var bgColor = index % 2 == 0 ? Colors.Grey.Lighten5 : Colors.White;
                
                // No.
                table.Cell().Background(bgColor).Padding(5).Text(index.ToString()).FontSize(9);
                
                // Description (show invoice description or invoice number)
                table.Cell().Background(bgColor).Padding(5).Column(col => 
                {
                    col.Item().Text($"Invoice #{item.InvoiceNumber}").FontSize(9).Bold();
                    if (!string.IsNullOrEmpty(item.InvoiceDescription))
                    {
                        col.Item().Text(item.InvoiceDescription).FontSize(8).FontColor(Colors.Grey.Darken1);
                    }
                });
                
                // Qty (always 1 for payment)
                table.Cell().Background(bgColor).Padding(5).Text("1").FontSize(9).AlignRight();
                
                // Unit
                table.Cell().Background(bgColor).Padding(5).Text("Payment").FontSize(9);
                
                // Unit Price (show allocated amount as unit price, or WHT if deducted)
                var unitPrice = item.AllocatedAmount;
                table.Cell().Background(bgColor).Padding(5).Text(unitPrice.ToString("N2")).FontSize(9).AlignRight();
                
                // Amount (same as unit price for qty=1)
                table.Cell().Background(bgColor).Padding(5).Text(item.AllocatedAmount.ToString("N2")).FontSize(9).AlignRight();
                
                index++;
            }
        });
    }

    private void ComposeTotals(IContainer container, ReceiptDto receipt)
    {
        container.Row(row =>
        {
            // Amount in words
            row.RelativeItem(2).Column(column =>
            {
                column.Item().Text("Amount in Words:").Bold().FontSize(10);
                column.Item().Text(_numberToWords.ConvertToEnglish(receipt.TotalReceivedAmount, "THB")).FontSize(7);
                column.Item().Text(_numberToWords.ConvertToThai(receipt.TotalReceivedAmount, "THB")).FontSize(7);
                
                column.Item().PaddingTop(20);
                ComposePaymentMethod(column, receipt);
            });

            // Totals table - Matching Invoice layout exactly
            row.RelativeItem(1).AlignRight().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn();
                    columns.ConstantColumn(100);
                });

                // Get totals from linked invoices
                var totalSubtotal = receipt.Allocations.Sum(a => a.InvoiceSubtotal);
                var totalBeforeVat = receipt.Allocations.Sum(a => a.InvoiceTotalBeforeVat);
                var totalVat = receipt.Allocations.Sum(a => a.InvoiceVatAmount);
                var totalWht = receipt.Allocations.Sum(a => a.WhtDeductedAmount);

                // Subtotal row
                table.Cell().Padding(3).Text("Subtotal:").AlignRight();
                table.Cell().Padding(3).Text($"{totalSubtotal:N2} THB").AlignRight();

                // Before VAT row
                table.Cell().Padding(3).Text("Before VAT:").AlignRight();
                table.Cell().Padding(3).Text($"{totalBeforeVat:N2} THB").AlignRight();

                // VAT row
                table.Cell().Padding(3).Text("VAT:").AlignRight();
                table.Cell().Padding(3).Text($"{totalVat:N2} THB").AlignRight();

                // WHT row (if any)
                if (totalWht > 0)
                {
                    table.Cell().Padding(3).Text("WHT Deducted:").AlignRight();
                    table.Cell().Padding(3).Text($"-{totalWht:N2}").AlignRight().FontColor(Colors.Red.Medium);
                }

                // Grand Total row (matching Invoice style)
                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Grand Total:").Bold().FontColor(Colors.White).AlignRight();
                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text($"{receipt.TotalReceivedAmount:N2} THB").Bold().FontColor(Colors.White).AlignRight();
            });
        });
    }

    private void ComposeNotes(IContainer container, ReceiptDto receipt)
    {
        if (!string.IsNullOrEmpty(receipt.Notes))
        {
            container.Column(column =>
            {
                column.Item().Text("Notes").Bold().FontSize(10);
                column.Item().Height(5);
                column.Item().Text(receipt.Notes).FontSize(8);
            });
        }
    }

    private void ComposeSignatures(IContainer container, ReceiptDto receipt)
    {
        container.PaddingTop(30).Row(row =>
        {
            row.RelativeItem().Column(column =>
            {
                column.Item().Text(text => 
                {
                    text.Span("Received by").Bold().FontSize(11);
                    text.Span(" (cash only)").FontSize(8).FontColor(Colors.Grey.Darken1);
                });
                column.Item().Text(" ").FontSize(11);
                column.Item().Height(50);
                column.Item().LineHorizontal(1);
                column.Item().Text("Authorized Signature").FontSize(10);
                column.Item().Text("Date: ________________________").FontSize(9);
            });

            row.ConstantItem(50);

            row.RelativeItem().Column(column =>
            {
                column.Item().Text($"For and behalf of: ").Bold().FontSize(11);
                column.Item().Text($"     {receipt.Company?.Name}").Bold().FontSize(11);
                
                // Display signature image if available
                if (!string.IsNullOrEmpty(receipt.Company?.SignatureUrl))
                {
                    try 
                    {
                        var fullSignaturePath = Path.Combine(_webRootPath, receipt.Company.SignatureUrl.TrimStart('/'));
                        if (File.Exists(fullSignaturePath))
                        {
                            column.Item().Height(50).Image(fullSignaturePath).FitHeight();
                        }
                        else
                        {
                            column.Item().Height(50); // Empty space if file not found
                        }
                    }
                    catch 
                    { 
                        column.Item().Height(50); // Empty space on error
                    }
                }
                else
                {
                    column.Item().Height(50); // Empty space for manual signature
                }
                
                column.Item().LineHorizontal(1);
                column.Item().Text("Authorized Signature").FontSize(10);
                column.Item().Text($"Date: {receipt.ReceiptDate.ToString("dd MMMM yyyy", CultureInfo.InvariantCulture)}").FontSize(9);
            });
        });
    }
    private void ComposePaymentMethod(ColumnDescriptor column, ReceiptDto receipt)
    {
        var redColor = Colors.Red.Medium; 
        
        column.Item().Text("Payment Method").FontSize(10).FontColor(redColor).Bold();
        column.Item().Text("Transfer to SCB Saving account no. 046-295443-9").FontSize(10).FontColor(redColor).Bold();
        column.Item().Text("Account Name Biz Applicaiotn Co., Ltd.").FontSize(10).FontColor(redColor).Bold();
        // column.Item().Row(row => 
        // {
        //      // Cash
        //      var isCash = receipt.PaymentMethod == PaymentMethod.Cash;
        //      Checkbox(row, isCash, "Cash");

        //      // Cheque
        //      var isCheque = receipt.PaymentMethod == PaymentMethod.Cheque;
        //      Checkbox(row, isCheque, "Cheque");

        //      // Other
        //      var isOther = !isCash && !isCheque;
        //      Checkbox(row, isOther, "Other");
        // });

        // // Lines
        // column.Item().PaddingTop(5).Row(row => 
        // {
        //      var bankText = !string.IsNullOrEmpty(receipt.BankName) ? $"Bank {receipt.BankName}" : "Bank ____________________";
        //      row.AutoItem().Text(bankText).FontSize(10).FontColor(redColor);

        //      var branchText = !string.IsNullOrEmpty(receipt.BankBranch) ? $"Branch {receipt.BankBranch}" : "Branch ____________________";
        //      row.AutoItem().PaddingLeft(10).Text(branchText).FontSize(10).FontColor(redColor);
        //      row.RelativeItem().Text("");
        // });
        
        // column.Item().PaddingTop(2).Row(row => 
        // {
        //      if (receipt.PaymentMethod == PaymentMethod.Cheque && !string.IsNullOrEmpty(receipt.ReferenceNo))
        //      {
        //          row.AutoItem().Text($"Cheque No. {receipt.ReferenceNo}").FontSize(10).FontColor(redColor).Underline();
        //      }
        //      else 
        //      {
        //          row.AutoItem().Text("Cheque No. ____________________").FontSize(10).FontColor(redColor);
        //      }
             
        //      var dateText = receipt.ChequeDate.HasValue 
        //         ? $"Cheque Date {receipt.ChequeDate.Value.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)}" 
        //         : "Cheque Date ____________________";
             
        //      row.AutoItem().PaddingLeft(10).Text(dateText).FontSize(10).FontColor(redColor);
        //      row.RelativeItem().Text("");
        // });

        // column.Item().PaddingTop(2).Text("Transfer to account no. ________________________________________").FontSize(10).FontColor(redColor);
    }

    private void Checkbox(RowDescriptor row, bool isChecked, string label)
    {
        row.AutoItem().Row(sub => {
            sub.ConstantItem(12).Height(12).Border(1).BorderColor(Colors.Red.Medium).Padding(0).AlignCenter().AlignMiddle().Text(isChecked ? "X" : "").FontSize(8).FontColor(Colors.Red.Medium);
            sub.ConstantItem(5);
            sub.AutoItem().Text(label).FontSize(10).FontColor(Colors.Red.Medium);
        });
        row.ConstantItem(15);
    }
}
