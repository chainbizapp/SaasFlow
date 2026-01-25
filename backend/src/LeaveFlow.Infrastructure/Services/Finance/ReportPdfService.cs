using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class ReportPdfService : IReportPdfService
{
    public ReportPdfService()
    {
        // License check handled centrally usually, or set here
        // QuestPDF.Settings.License = LicenseType.Community; 
    }

    public byte[] GenerateArAgingPdf(ArAgingReportDto report)
    {
        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(1, Unit.Centimetre);
                page.Size(PageSizes.A4.Landscape());
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("AR Aging Report").FontSize(20).Bold();
                        col.Item().Text($"As of Date: {report.AsOfDate:dd MMM yyyy}");
                    });
                });

                page.Content().PaddingVertical(10).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn(3); // Customer
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn(); // Total
                    });

                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("Customer").Bold();
                        header.Cell().Element(CellStyle).Text("Current");
                        header.Cell().Element(CellStyle).Text("1-30 Days");
                        header.Cell().Element(CellStyle).Text("31-60 Days");
                        header.Cell().Element(CellStyle).Text("61-90 Days");
                        header.Cell().Element(CellStyle).Text("> 90 Days");
                        header.Cell().Element(CellStyle).Text("Total").Bold();
                        
                        static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten1).PaddingVertical(5);
                    });

                    foreach (var item in report.Items)
                    {
                        table.Cell().Element(CellStyle).Text(item.CustomerName);
                        table.Cell().Element(CellStyle).Text($"{item.Current:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Days1To30:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Days31To60:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Days61To90:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.DaysOver90:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Total:N2}").AlignRight().Bold();
                        
                        static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten3).PaddingVertical(3);
                    }
                    
                    // Footer
                    table.Cell().Element(FooterStyle).Text("TOTAL").Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.TotalCurrent:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.Total1To30:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.Total31To60:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.Total61To90:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.TotalOver90:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.TotalOutstanding:N2}").AlignRight().Bold();
                    
                     static IContainer FooterStyle(IContainer container) => 
                            container.BorderTop(1).BorderColor(Colors.Black).PaddingVertical(3);

                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Page ");
                    x.CurrentPageNumber();
                });
            });
        }).GeneratePdf();
    }

    public byte[] GenerateApAgingPdf(ApAgingReportDto report)
    {
         return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(1, Unit.Centimetre);
                page.Size(PageSizes.A4.Landscape());
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("AP Aging Report").FontSize(20).Bold();
                        col.Item().Text($"As of Date: {report.AsOfDate:dd MMM yyyy}");
                    });
                });

                page.Content().PaddingVertical(10).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn(3); // Vendor
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn(); // Total
                    });

                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("Vendor").Bold();
                        header.Cell().Element(CellStyle).Text("Current");
                        header.Cell().Element(CellStyle).Text("1-30 Days");
                        header.Cell().Element(CellStyle).Text("31-60 Days");
                        header.Cell().Element(CellStyle).Text("61-90 Days");
                        header.Cell().Element(CellStyle).Text("> 90 Days");
                        header.Cell().Element(CellStyle).Text("Total").Bold();
                        
                         static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten1).PaddingVertical(5);
                    });

                    foreach (var item in report.Items)
                    {
                        table.Cell().Element(CellStyle).Text(item.VendorName);
                        table.Cell().Element(CellStyle).Text($"{item.Current:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Days1To30:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Days31To60:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Days61To90:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.DaysOver90:N2}").AlignRight();
                        table.Cell().Element(CellStyle).Text($"{item.Total:N2}").AlignRight().Bold();
                        
                        static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten3).PaddingVertical(3);
                    }
                    
                    // Footer
                    table.Cell().Element(FooterStyle).Text("TOTAL").Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.TotalCurrent:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.Total1To30:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.Total31To60:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.Total61To90:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.TotalOver90:N2}").AlignRight().Bold();
                    table.Cell().Element(FooterStyle).Text($"{report.TotalOutstanding:N2}").AlignRight().Bold();
                    
                     static IContainer FooterStyle(IContainer container) => 
                            container.BorderTop(1).BorderColor(Colors.Black).PaddingVertical(3);
                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Page ");
                    x.CurrentPageNumber();
                });
            });
        }).GeneratePdf();
    }

    public byte[] GenerateTrialBalancePdf(TrialBalanceReportDto report)
    {
         return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(1, Unit.Centimetre);
                page.Size(PageSizes.A4);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("Trial Balance").FontSize(20).Bold();
                        col.Item().Text($"As of Date: {report.AsOfDate:dd MMM yyyy}");
                    });
                });

                page.Content().PaddingVertical(10).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(80); // Code
                        columns.RelativeColumn(3); // Name
                        columns.RelativeColumn(); // Debit
                        columns.RelativeColumn(); // Credit
                    });

                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("Code").Bold();
                        header.Cell().Element(CellStyle).Text("Account Name").Bold();
                        header.Cell().Element(CellStyle).AlignRight().Text("Debit").Bold();
                        header.Cell().Element(CellStyle).AlignRight().Text("Credit").Bold();
                        
                         static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten1).PaddingVertical(5);
                    });

                    foreach (var item in report.Items)
                    {
                        table.Cell().Element(CellStyle).Text(item.AccountCode);
                        table.Cell().Element(CellStyle).Text(item.AccountName);
                        table.Cell().Element(CellStyle).AlignRight().Text(item.Debit != 0 ? $"{item.Debit:N2}" : "");
                        table.Cell().Element(CellStyle).AlignRight().Text(item.Credit != 0 ? $"{item.Credit:N2}" : "");
                        
                         static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten3).PaddingVertical(3);
                    }
                    
                    // Footer
                    table.Cell().Element(FooterStyle).Text("");
                    table.Cell().Element(FooterStyle).Text("TOTAL").Bold().AlignRight();
                    table.Cell().Element(FooterStyle).AlignRight().Text($"{report.TotalDebit:N2}").Bold();
                    table.Cell().Element(FooterStyle).AlignRight().Text($"{report.TotalCredit:N2}").Bold();
                    
                     static IContainer FooterStyle(IContainer container) => 
                            container.BorderTop(1).BorderColor(Colors.Black).PaddingVertical(3);
                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Page ");
                    x.CurrentPageNumber();
                });
            });
        }).GeneratePdf();
    }

    public byte[] GenerateSalesPdf(SalesReportDto report)
    {
         return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(1, Unit.Centimetre);
                page.Size(PageSizes.A4.Landscape());
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("Sales Report").FontSize(20).Bold();
                        col.Item().Text($"Period: {report.FromDate:dd MMM yyyy} - {report.ToDate:dd MMM yyyy}");
                    });
                });

                page.Content().PaddingVertical(10).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(70); // Date
                        columns.ConstantColumn(90); // Inv No
                        columns.RelativeColumn(2); // Customer
                        columns.RelativeColumn(2); // Ref
                        columns.ConstantColumn(60); // Status
                        columns.RelativeColumn(); // Subtotal
                        columns.RelativeColumn(); // VAT
                        columns.RelativeColumn(); // Total
                    });

                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("Date").Bold();
                        header.Cell().Element(CellStyle).Text("Inv No").Bold();
                        header.Cell().Element(CellStyle).Text("Customer").Bold();
                        header.Cell().Element(CellStyle).Text("Reference").Bold();
                        header.Cell().Element(CellStyle).Text("Status").Bold();
                        header.Cell().Element(CellStyle).AlignRight().Text("Subtotal").Bold();
                        header.Cell().Element(CellStyle).AlignRight().Text("VAT").Bold();
                        header.Cell().Element(CellStyle).AlignRight().Text("Total").Bold();
                        
                         static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten1).PaddingVertical(5);
                    });

                    foreach (var item in report.Items)
                    {
                        table.Cell().Element(CellStyle).Text($"{item.Date:dd/MM/yyyy}");
                        table.Cell().Element(CellStyle).Text(item.InvoiceNumber);
                        table.Cell().Element(CellStyle).Text(item.CustomerName);
                        table.Cell().Element(CellStyle).Text(item.Reference);
                        table.Cell().Element(CellStyle).Text(item.Status);
                        
                        table.Cell().Element(CellStyle).AlignRight().Text($"{item.Subtotal:N2}");
                        table.Cell().Element(CellStyle).AlignRight().Text($"{item.VatAmount:N2}");
                        table.Cell().Element(CellStyle).AlignRight().Text($"{item.GrandTotal:N2}");
                        
                         static IContainer CellStyle(IContainer container) => 
                            container.BorderBottom(1).BorderColor(Colors.Grey.Lighten3).PaddingVertical(3);
                    }
                    
                    // Footer
                    table.Cell().ColumnSpan(5).Element(FooterStyle).Text("TOTAL").Bold().AlignRight();
                    table.Cell().Element(FooterStyle).AlignRight().Text($"{report.TotalSales:N2}").Bold();
                    table.Cell().Element(FooterStyle).AlignRight().Text($"{report.TotalVat:N2}").Bold();
                    table.Cell().Element(FooterStyle).AlignRight().Text($"{report.TotalGrand:N2}").Bold();
                    
                     static IContainer FooterStyle(IContainer container) => 
                            container.BorderTop(1).BorderColor(Colors.Black).PaddingVertical(3);
                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Page ");
                    x.CurrentPageNumber();
                });
            });
        }).GeneratePdf();
    }
}
