using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LeaveFlow.Infrastructure.Services.Finance;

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
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Element(c => ComposeHeader(c, receipt));
                page.Content().Element(c => ComposeContent(c, receipt));
                // page.Footer().Element(c => ComposeFooter(c)); // Optional, matching Invoice (commented out footer or minimal)
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    private void ComposeHeader(IContainer container, ReceiptDto receipt)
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
            column.Item().Element(c => ComposeSignatures(c));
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
                
                // Payment Method on the right (like "Contact Sales" in invoice, but meaningful here)
                row.RelativeItem().AlignRight().Column(subColumn => 
                {
                    subColumn.Item().Text("Payment Method").Bold().FontSize(9);
                    subColumn.Item().Text(receipt.PaymentMethod.ToString()).FontSize(9);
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
            table.ColumnsDefinition(columns =>
            {
                columns.ConstantColumn(30);   // No.
                columns.RelativeColumn(3);    // Description / Invoice
                columns.ConstantColumn(80);   // WHT Deducted
                columns.ConstantColumn(80);   // Amount Paid
            });

            // Header matching Invoice style
            table.Header(header =>
            {
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("No.").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Description / Invoice No.").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("WHT Deducted").FontColor(Colors.White).FontSize(9).AlignRight();
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Amount Paid").FontColor(Colors.White).FontSize(9).AlignRight();
            });

            var index = 1;
            foreach (var item in receipt.Allocations)
            {
                var bgColor = index % 2 == 0 ? Colors.Grey.Lighten5 : Colors.White;
                
                table.Cell().Background(bgColor).Padding(5).Text(index.ToString()).FontSize(9);
                table.Cell().Background(bgColor).Padding(5).Column(col => 
                {
                    col.Item().Text($"Invoice #{item.InvoiceNumber}").FontSize(9).Bold();
                    if (!string.IsNullOrEmpty(item.InvoiceDescription))
                    {
                         col.Item().Text(item.InvoiceDescription).FontSize(8).FontColor(Colors.Grey.Darken1);
                    }
                });
                table.Cell().Background(bgColor).Padding(5).Text(item.WhtDeductedAmount > 0 ? item.WhtDeductedAmount.ToString("N2") : "-").FontSize(9).AlignRight();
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
            });

            // Totals table
            row.RelativeItem(1).AlignRight().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn();
                    columns.ConstantColumn(100);
                });

                var totalWht = receipt.Allocations.Sum(a => a.WhtDeductedAmount);

                if (totalWht > 0)
                {
                     table.Cell().Padding(3).Text("Total WHT:").AlignRight();
                     table.Cell().Padding(3).Text($"{totalWht:N2}").AlignRight();
                }

                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Total Received:").Bold().FontColor(Colors.White).AlignRight();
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

    private void ComposeSignatures(IContainer container)
    {
        container.PaddingTop(30).Row(row =>
        {
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Collector").Bold().FontSize(11);
                column.Item().Height(50);
                column.Item().LineHorizontal(1);
                column.Item().Text("Authorized Signature").FontSize(10);
                column.Item().Text("Date: ________________________").FontSize(9);
            });

            row.ConstantItem(50);

            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Receiver (Company)").Bold().FontSize(11);
                column.Item().Height(50);
                column.Item().LineHorizontal(1);
                column.Item().Text("Authorized Signature").FontSize(10);
                column.Item().Text("Date: ________________________").FontSize(9);
            });
        });
    }
}
