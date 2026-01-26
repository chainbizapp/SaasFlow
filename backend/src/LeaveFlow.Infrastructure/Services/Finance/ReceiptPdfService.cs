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
                page.Footer().Element(c => ComposeFooter(c));
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    private void ComposeHeader(IContainer container, ReceiptDto receipt)
    {
        container.Row(row =>
        {
            // Company Info (Left)
            row.RelativeItem().Column(column =>
            {
                // In a real scenario, we'd fetch Company details to show here
                // For now using placeholder or if we extend DTO to include Company Snapshot
                column.Item().Text("Company Name").FontSize(16).Bold().FontColor(Colors.Blue.Darken2);
                column.Item().Text("123 Business Rd, Bangkok 10110").FontSize(9);
                column.Item().Text("Tax ID: 0105555555555").FontSize(9);
            });

            // Receipt Info (Right)
            row.ConstantItem(200).Column(column =>
            {
                column.Item().AlignRight().Text("RECEIPT").FontSize(24).Bold().FontColor(Colors.Blue.Darken2);
                column.Item().AlignRight().Text($"No: {receipt.ReceiptNumber}").FontSize(11).Bold();
                var rDate = receipt.ReceiptDate.ToLocalTime();
                column.Item().AlignRight().Text($"Date: {rDate:d MMMM yyyy}").FontSize(10);
            });
        });
    }

    private void ComposeContent(IContainer container, ReceiptDto receipt)
    {
        container.PaddingVertical(20).Column(column =>
        {
            // Info Row
            column.Item().Row(row => 
            {
                row.RelativeItem().Column(col => 
                {
                    col.Item().Text("Received From:").Bold();
                    // Just showing allocation invoice numbers for now as we don't have Customer Name in DTO explicitly
                    // (It's in the Invoice, but DTO is flat). 
                    // MVP Tradeoff: "See attached invoices"
                    col.Item().Text($"Reference: {receipt.ReferenceNo}"); 
                });
                
                row.RelativeItem().AlignRight().Column(col => 
                {
                    col.Item().Text($"Payment Method: {GetPaymentMethodName(receipt.PaymentMethod)}");
                });
            });
            
            column.Item().Height(20);

            // Table
            column.Item().Element(c => ComposeTable(c, receipt));

            // Totals
            column.Item().Element(c => ComposeTotals(c, receipt));
            
            column.Item().Height(30);
            
            // Signatures
            column.Item().Element(c => ComposeSignatures(c));
        });
    }

    private void ComposeTable(IContainer container, ReceiptDto receipt)
    {
        container.Table(table =>
        {
            table.ColumnsDefinition(columns =>
            {
                columns.ConstantColumn(30);
                columns.RelativeColumn();
                columns.ConstantColumn(100);
            });

            table.Header(header =>
            {
                header.Cell().Element(CellStyle).Text("#");
                header.Cell().Element(CellStyle).Text("Description / Invoice No.");
                header.Cell().Element(CellStyle).AlignRight().Text("Amount");

                static IContainer CellStyle(IContainer container)
                {
                    return container.Background(Colors.Blue.Darken2).Padding(5); // Fixed styling method usage
                }
            });

            int index = 1;
            foreach (var item in receipt.Allocations)
            {
                var currentIndex = index++;
                table.Cell().Element(CellStyle).Text(currentIndex.ToString());
                table.Cell().Element(CellStyle).Text($"Payment for Invoice No: {item.InvoiceNumber}");
                table.Cell().Element(CellStyle).AlignRight().Text($"{item.AllocatedAmount:N2}");

                static IContainer CellStyle(IContainer container)
                {
                    return container.BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5);
                }
            }
        });
    }

    private void ComposeTotals(IContainer container, ReceiptDto receipt)
    {
        container.PaddingTop(10).Row(row =>
        {
            // Left: Word Amount
            row.RelativeItem().Column(col => 
            {
                col.Item().Text("Amount in Words:").Bold().FontSize(8);
                col.Item().Text(_numberToWords.ConvertToEnglish(receipt.TotalReceivedAmount, "THB")).FontSize(8); 
            });

            // Right: Figures
            row.ConstantItem(200).Column(column =>
            {
                column.Item().Row(r => {
                    r.RelativeItem().Text("Total Received:").Bold().AlignRight();
                    r.RelativeItem().Text($"{receipt.TotalReceivedAmount:N2}").Bold().AlignRight();
                });
                
                var totalWht = receipt.Allocations.Sum(a => a.WhtDeductedAmount);
                if (totalWht > 0)
                {
                    column.Item().PaddingTop(2).Row(r => {
                        r.RelativeItem().Text("(WHT Deducted):").FontSize(8).AlignRight();
                        r.RelativeItem().Text($"{totalWht:N2}").FontSize(8).AlignRight();
                    });
                }
            });
        });
    }

    private void ComposeSignatures(IContainer container)
    {
        container.Row(row =>
        {
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Collector").AlignCenter();
                column.Item().Height(40);
                column.Item().LineHorizontal(1);
            });
            
            row.ConstantItem(50);
            
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Authorized Signature").AlignCenter();
                column.Item().Height(40);
                column.Item().LineHorizontal(1);
            });
        });
    }
    
    private void ComposeFooter(IContainer container)
    {
        container.AlignCenter().Text(x =>
        {
            x.CurrentPageNumber();
            x.Span(" / ");
            x.TotalPages();
        });
    }

    private string GetPaymentMethodName(LeaveFlow.Core.Enums.PaymentMethod method)
    {
        return method.ToString();
    }
}
