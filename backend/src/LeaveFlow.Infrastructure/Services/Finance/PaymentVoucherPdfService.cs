using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class PaymentVoucherPdfService : IPaymentVoucherPdfService
{
    private readonly INumberToWordsService _numberToWords;
    private readonly string _webRootPath;

    public PaymentVoucherPdfService(INumberToWordsService numberToWords, string webRootPath)
    {
        _numberToWords = numberToWords;
        _webRootPath = webRootPath;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public Task<byte[]> GenerateAsync(PaymentVoucher voucher)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Element(c => ComposeHeader(c, voucher));
                page.Content().Element(c => ComposeContent(c, voucher));
                page.Footer().Element(c => ComposeFooter(c));
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    private void ComposeHeader(IContainer container, PaymentVoucher voucher)
    {
        container.Row(row =>
        {
            // Left: Company Info
            row.RelativeItem().Column(column =>
            {
                column.Item().Text(voucher.Company?.Name ?? "Company Name").FontSize(16).Bold().FontColor(Colors.Blue.Darken2);
                column.Item().Text("(Head Office)").FontSize(10).Bold().FontColor(Colors.Blue.Darken2);
                
                if (!string.IsNullOrEmpty(voucher.Company?.Address))
                    column.Item().Text(voucher.Company.Address).FontSize(9);
                
                if (!string.IsNullOrEmpty(voucher.Company?.TaxId))
                    column.Item().Text($"Tax ID: {voucher.Company.TaxId}").FontSize(9);
            });

            // Right: Voucher Details
            row.ConstantItem(200).Column(column =>
            {
                column.Item().AlignRight().Text("PAYMENT VOUCHER").FontSize(20).Bold().FontColor(Colors.Blue.Darken2);
                column.Item().AlignRight().Text($"No: {voucher.VoucherNumber}").FontSize(10).Bold();
                var paymentDate = voucher.PaymentDate.ToLocalTime();
                column.Item().AlignRight().Text($"Date: {paymentDate:d MMMM yyyy}").FontSize(9);
                column.Item().AlignRight().Text($"Status: {voucher.Status}").FontSize(9).Bold();
            });
        });
    }

    private void ComposeContent(IContainer container, PaymentVoucher voucher)
    {
        container.PaddingVertical(10).Column(column =>
        {
            column.Spacing(10);

            // Vendor Info
            column.Item().Background(Colors.Grey.Lighten4).Padding(10).Row(row =>
            {
                row.RelativeItem().Column(subColumn =>
                {
                    subColumn.Item().Text("Paid To").Bold().FontSize(11).FontColor(Colors.Blue.Darken2);
                    if (voucher.Vendor != null)
                    {
                        subColumn.Item().Text(voucher.Vendor.CompanyName).Bold();
                        subColumn.Item().Text(voucher.Vendor.Address ?? "").FontSize(9);
                        if (!string.IsNullOrEmpty(voucher.Vendor.TaxId))
                            subColumn.Item().Text($"Tax ID: {voucher.Vendor.TaxId}").FontSize(9);
                    }
                    else
                    {
                        subColumn.Item().Text($"Vendor ID: {voucher.VendorId}").Italic();
                    }
                });

                row.RelativeItem().AlignRight().Column(subColumn =>
                {
                    subColumn.Item().Text("Payment Method").Bold().FontSize(9);
                    subColumn.Item().Text(voucher.PaymentMethod.ToString()).FontSize(9);
                    if (!string.IsNullOrEmpty(voucher.ReferenceNumber))
                        subColumn.Item().Text($"Ref: {voucher.ReferenceNumber}").FontSize(9);
                });
            });

            // Allocations Table
            column.Item().Element(c => ComposeTable(c, voucher));

            // Totals
            column.Item().Element(c => ComposeTotals(c, voucher));

            // Notes
            if (!string.IsNullOrEmpty(voucher.Notes))
            {
                column.Item().PaddingTop(10).Column(c =>
                {
                    c.Item().Text("Notes").Bold().FontSize(10);
                    c.Item().Text(voucher.Notes).FontSize(9);
                });
            }

            // Signatures
            column.Item().PaddingTop(30).Element(ComposeSignatures);
        });
    }

    private void ComposeTable(IContainer container, PaymentVoucher voucher)
    {
        container.Table(table =>
        {
            table.ColumnsDefinition(columns =>
            {
                columns.ConstantColumn(30);
                columns.RelativeColumn();
                columns.ConstantColumn(120);
            });

            table.Header(header =>
            {
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("#").FontColor(Colors.White);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Bill Number").FontColor(Colors.White);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Amount Paid").FontColor(Colors.White).AlignRight();
            });

            var index = 1;
            foreach (var allocation in voucher.Allocations)
            {
                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(index++.ToString());
                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(allocation.Bill?.BillNumber ?? $"Bill #{allocation.BillId}");
                table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text($"{allocation.AmountAllocated:N2}").AlignRight();
            }
        });
    }

    private void ComposeTotals(IContainer container, PaymentVoucher voucher)
    {
        container.Row(row =>
        {
            row.RelativeItem(2).Column(column =>
            {
                column.Item().Text("Amount in Words:").Bold().FontSize(10);
                column.Item().Text(_numberToWords.ConvertToEnglish(voucher.NetAmount, "THB")).FontSize(8);
                column.Item().Text(_numberToWords.ConvertToThai(voucher.NetAmount, "THB")).FontSize(8);
            });

            row.RelativeItem(1).AlignRight().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn();
                    columns.ConstantColumn(80);
                });

                table.Cell().Padding(2).Text("Gross Amount:").AlignRight();
                table.Cell().Padding(2).Text($"{voucher.GrossAmount:N2}").AlignRight();

                if (voucher.WhtAmount > 0)
                {
                    table.Cell().Padding(2).Text("WHT Withheld:").AlignRight();
                    table.Cell().Padding(2).Text($"-{voucher.WhtAmount:N2}").AlignRight().FontColor(Colors.Red.Medium);
                }

                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Net Payment:").Bold().FontColor(Colors.White).AlignRight();
                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text($"{voucher.NetAmount:N2}").Bold().FontColor(Colors.White).AlignRight();
            });
        });
    }

    private void ComposeSignatures(IContainer container)
    {
        container.Row(row =>
        {
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Prepared By").AlignCenter();
                column.Item().Height(40);
                column.Item().LineHorizontal(1);
            });
            row.ConstantItem(40);
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Approved By").AlignCenter();
                column.Item().Height(40);
                column.Item().LineHorizontal(1);
            });
            row.ConstantItem(40);
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Recipient").AlignCenter();
                column.Item().Height(40);
                column.Item().LineHorizontal(1);
            });
        });
    }

    private void ComposeFooter(IContainer container)
    {
        container.AlignCenter().Text(x =>
        {
            x.Span("Page ");
            x.CurrentPageNumber();
            x.Span(" of ");
            x.TotalPages();
        });
    }
}
