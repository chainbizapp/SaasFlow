using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Interfaces;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// PDF generation service using QuestPDF for professional quotation documents
/// </summary>
public class QuotationPdfService : IQuotationPdfService
{
    private readonly INumberToWordsService _numberToWords;
    private readonly string _webRootPath;

    public QuotationPdfService(INumberToWordsService numberToWords, string webRootPath)
    {
        _numberToWords = numberToWords;
        _webRootPath = webRootPath;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public Task<byte[]> GenerateAsync(Quotation quotation)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Element(c => ComposeHeader(c, quotation));
                page.Content().Element(c => ComposeContent(c, quotation));
                // page.Footer().Element(c => ComposeFooter(c, quotation));
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    public Task<byte[]> GenerateThaiAsync(Quotation quotation)
    {
        // Thai version - same structure with Thai text
        return GenerateAsync(quotation);
    }

    private void ComposeHeader(IContainer container, Quotation quotation)
    {
        container.Row(row =>
        {
            // Left: Company Info & Logo
            // Left: Company Info & Logo
            row.RelativeItem().Row(companyRow => 
            {
                // Logo (if available)
                if (!string.IsNullOrEmpty(quotation.Company?.LogoUrl))
                {
                   try 
                    {
                        var fullLogoPath = Path.Combine(_webRootPath, quotation.Company.LogoUrl.TrimStart('/'));
                        if (File.Exists(fullLogoPath))
                        {
                            companyRow.ConstantItem(60).Height(50).Image(fullLogoPath).FitArea();
                        }
                    }
                    catch { /* Ignore */ }
                }

                // Text details to the right of logo
                companyRow.RelativeItem().PaddingLeft(2).Column(column =>
                {
                     // Company Name
                    column.Item().Text(quotation.Company?.Name ?? "Company Name").FontSize(16).Bold().FontColor(Colors.Blue.Darken2);
                    column.Item().Text("(Head Office)").FontSize(10).Bold().FontColor(Colors.Blue.Darken2);
                    // Contact Person
                    // if (!string.IsNullOrEmpty(quotation.Company?.ContactName))
                    //      column.Item().Text($"Contact Person: {quotation.Company.ContactName}").FontSize(9);
                    
                    // Address
                    if (!string.IsNullOrEmpty(quotation.Company?.Address))
                        column.Item().Text(quotation.Company.Address).FontSize(9);
                                        // Tax ID (After Phone as requested)


                    if (!string.IsNullOrEmpty(quotation.Company?.TaxId))
                         column.Item().Text($"Tax ID: {quotation.Company.TaxId}").FontSize(9);
                    // Phone
                     if (!string.IsNullOrEmpty(quotation.Company?.Phone))
                        column.Item().Text($"Phone: {quotation.Company.Phone}").FontSize(9);



                });
            });

            // Right: Quotation Details
            row.ConstantItem(200).Column(column =>
            {
                column.Item().AlignRight().Text("QUOTATION").FontSize(24).Bold().FontColor(Colors.Blue.Darken2);
                column.Item().AlignRight().Text($"No: {quotation.QuotationNo}").FontSize(11).Bold();
                column.Item().AlignRight().Text($"Date: {quotation.IssueDate.ToString("d MMMM yyyy", System.Globalization.CultureInfo.InvariantCulture)}").FontSize(10);
                column.Item().AlignRight().Text($"Valid Until: {quotation.ValidUntilDate.ToString("d MMMM yyyy", System.Globalization.CultureInfo.InvariantCulture)}").FontSize(10);
                column.Item().AlignRight().Text($"Version: {quotation.Version}").FontSize(10).FontColor(Colors.Grey.Medium);
                column.Item().AlignRight().Text($"Status: {quotation.Status}").FontSize(10).Bold();
            });
        });
    }

    private void ComposeContent(IContainer container, Quotation quotation)
    {
        container.Column(column =>
        {
            column.Spacing(15);

            // Customer Info Section
            column.Item().Element(c => ComposeCustomerInfo(c, quotation));

            // Project Reference (if any)
            if (!string.IsNullOrEmpty(quotation.ProjectName))
            {
                column.Item().Element(c => ComposeProjectInfo(c, quotation));
            }

            // Line Items Table
            column.Item().Element(c => ComposeLineItems(c, quotation));

            // Price Summary
            column.Item().Element(c => ComposePriceSummary(c, quotation));

            // Two-column layout for Payment Terms and Terms & Conditions
            column.Item().Row(row => 
            {
                // Left Column: Payment Terms
                row.RelativeItem().Column(col => 
                {
                    if (!string.IsNullOrEmpty(quotation.PaymentTermDescription) || quotation.PaymentMilestones.Any())
                    {
                        col.Item().Element(c => ComposePaymentTerms(c, quotation));
                    }
                });

                row.ConstantItem(20); // Gutter

                // Right Column: Warranty/MA and Terms & Conditions
                row.RelativeItem().Column(col =>
                {
                    if (quotation.WarrantyIncluded || quotation.MaIncluded)
                    {
                        col.Item().Element(c => ComposeWarrantyAndMa(c, quotation));
                        col.Item().Height(10);
                    }

                    if (!string.IsNullOrEmpty(quotation.TermsAndConditions))
                    {
                        col.Item().Element(c => ComposeTerms(c, quotation));
                    }
                });
            });

            // Signatures
            column.Item().Element(c => ComposeSignatures(c, quotation));
        });
    }

    private void ComposeCustomerInfo(IContainer container, Quotation quotation)
    {
        container.Background(Colors.Grey.Lighten4).Padding(10).Row(row =>
        {
            // Title
            row.ConstantItem(80).Text("Customer").Bold().FontSize(11);

            // Content
            row.RelativeItem().Row(contentRow =>
            {
                // Left Column: Company Details
                contentRow.RelativeItem().Column(subColumn =>
                {
                    subColumn.Item().Text(quotation.CustomerCompanyName);

                    subColumn.Item().Text(quotation.CustomerAddress);
                    if (!string.IsNullOrEmpty(quotation.CustomerTaxId))
                        subColumn.Item().Text($"Tax ID: {quotation.CustomerTaxId}");
                });

                // Right Column: Contact Details
                contentRow.RelativeItem().Column(subColumn =>
                {
                    subColumn.Item().Text($"Contact: {quotation.CustomerContactName}");
                    if (!string.IsNullOrEmpty(quotation.CustomerContactPosition))
                        subColumn.Item().Text(quotation.CustomerContactPosition);
                    subColumn.Item().Text($"{quotation.CustomerContactPhone} | {quotation.CustomerContactEmail}");

                });
            });
        });
    }

    private void ComposeProjectInfo(IContainer container, Quotation quotation)
    {
        container.Background(Colors.Blue.Lighten5).Padding(10).Row(row =>
        {
            // Title
            row.ConstantItem(100).Text("Project Reference").Bold().FontSize(11);

            // Content
            row.RelativeItem().Column(col => 
            {
                col.Item().Text(quotation.ProjectName);
                if (!string.IsNullOrEmpty(quotation.ProjectCode))
                    col.Item().Text($"Code: {quotation.ProjectCode}");
                if (!string.IsNullOrEmpty(quotation.ReferenceDocument))
                    col.Item().Text($"Reference: {quotation.ReferenceDocument}");
            });
        });
    }

    private void ComposeLineItems(IContainer container, Quotation quotation)
    {
        container.Column(column =>
        {
            column.Item().Text("Items / Services").Bold().FontSize(11);
            column.Item().Height(5);

            column.Item().Table(table =>
            {
                // Define columns
                table.ColumnsDefinition(columns =>
                {
                    columns.ConstantColumn(30);   // No.
                    columns.RelativeColumn(3);    // Description
                    columns.ConstantColumn(60);   // Quantity
                    columns.ConstantColumn(40);   // Unit
                    columns.ConstantColumn(80);   // Unit Price
                    columns.ConstantColumn(80);   // Amount
                });

                // Header
                table.Header(header =>
                {
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5)
                        .Text("No.").FontColor(Colors.White).FontSize(9);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5)
                        .Text("Description").FontColor(Colors.White).FontSize(9);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5)
                        .Text("Qty").FontColor(Colors.White).FontSize(9).AlignRight();
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5)
                        .Text("Unit").FontColor(Colors.White).FontSize(9);
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5)
                        .Text("Unit Price").FontColor(Colors.White).FontSize(9).AlignRight();
                    header.Cell().Background(Colors.Blue.Darken2).Padding(5)
                        .Text("Amount").FontColor(Colors.White).FontSize(9).AlignRight();
                });

                // Data rows
                foreach (var item in quotation.LineItems.OrderBy(li => li.ItemNo))
                {
                    if (item.IsSectionHeader)
                    {
                        // Section header spans all columns
                        table.Cell().ColumnSpan(6).Background(Colors.Grey.Lighten3).Padding(5)
                            .Text(item.Description).Bold().FontSize(10);
                    }
                    else
                    {
                        var bgColor = item.ItemNo % 2 == 0 ? Colors.Grey.Lighten5 : Colors.White;
                        
                        table.Cell().Background(bgColor).Padding(5)
                            .Text(item.ItemNo.ToString()).FontSize(9);
                        table.Cell().Background(bgColor).Padding(5)
                            .Text(item.Description).FontSize(9);
                        table.Cell().Background(bgColor).Padding(5)
                            .Text(item.Quantity?.ToString("N0") ?? "-").FontSize(9).AlignRight();
                        table.Cell().Background(bgColor).Padding(5)
                            .Text(item.Unit ?? "-").FontSize(9);
                        table.Cell().Background(bgColor).Padding(5)
                            .Text(item.UnitPrice?.ToString("N2") ?? "-").FontSize(9).AlignRight();
                        table.Cell().Background(bgColor).Padding(5)
                            .Text(item.LineAmount?.ToString("N2") ?? "-").FontSize(9).AlignRight();
                    }
                }
            });
        });
    }

    private void ComposePriceSummary(IContainer container, Quotation quotation)
    {
        container.Row(row =>
        {
            row.RelativeItem(2).Column(column =>
            {
                // Amount in words
                column.Item().Text("Amount in Words:").Bold().FontSize(10);
                column.Item().Text(_numberToWords.ConvertToEnglish(quotation.GrandTotal, quotation.Currency)).FontSize(7);
                column.Item().Text(_numberToWords.ConvertToThai(quotation.GrandTotal, quotation.Currency)).FontSize(7);
            });

            row.RelativeItem(1).AlignRight().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn();
                    columns.ConstantColumn(100);
                });

                table.Cell().Padding(3).Text("Subtotal:").AlignRight();
                table.Cell().Padding(3).Text($"{quotation.Subtotal:N2} {quotation.Currency}").AlignRight();

                if (quotation.TotalDiscount > 0)
                {
                    table.Cell().Padding(3).Text("Discount:").AlignRight();
                    table.Cell().Padding(3).Text($"-{quotation.TotalDiscount:N2}").AlignRight().FontColor(Colors.Red.Medium);
                }

                 
                table.Cell().Padding(3).Text("Before VAT:").AlignRight();
                table.Cell().Padding(3).Text($"{quotation.TotalBeforeVat:N2} {quotation.Currency}").AlignRight();
                 if (quotation.VatRate == 0)
                 {
                    table.Cell().Padding(3).Text($"VAT :").AlignRight();
                 }
                 else 
                 {
                    table.Cell().Padding(3).Text($"VAT ({quotation.VatRate:0}%):").AlignRight();
                 }

                table.Cell().Padding(3).Text($"{quotation.VatAmount:N2} {quotation.Currency}").AlignRight();

                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Grand Total:").Bold().FontColor(Colors.White).AlignRight();
                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text($"{quotation.GrandTotal:N2} {quotation.Currency}").Bold().FontColor(Colors.White).AlignRight();
            });
        });
    }

    private void ComposePaymentTerms(IContainer container, Quotation quotation)
    {
        container.Column(column =>
        {
            column.Item().Text("Payment Terms").Bold().FontSize(10);
            column.Item().Height(5);

            if (!string.IsNullOrEmpty(quotation.PaymentTermDescription))
            {
                column.Item().Text(quotation.PaymentTermDescription).FontSize(8);
            }

            if (quotation.PaymentMilestones.Any())
            {
                column.Item().Height(5);
                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn();
                        columns.ConstantColumn(80);
                    });

                    foreach (var milestone in quotation.PaymentMilestones.OrderBy(m => m.DisplayOrder))
                    {
                        table.Cell().Padding(3).Text(milestone.Description).FontSize(8);
                        table.Cell().Padding(3).Text($"{milestone.PaymentPercentage:N2}%").AlignRight().FontSize(8);
                    }
                });
            }
        });
    }

    private void ComposeWarrantyAndMa(IContainer container, Quotation quotation)
    {
        container.Column(column =>
        {
            if (quotation.WarrantyIncluded)
            {
                column.Item().Text("Warranty").Bold().FontSize(11);
                column.Item().Text($"Duration: {quotation.WarrantyDurationMonths} months").FontSize(10);
                if (!string.IsNullOrEmpty(quotation.WarrantyCoverageDescription))
                    column.Item().Text($"Coverage: {quotation.WarrantyCoverageDescription}").FontSize(10);
                column.Item().Height(10);
            }

            if (quotation.MaIncluded)
            {
                column.Item().Text("Maintenance Agreement (MA)").Bold().FontSize(11);
                if (quotation.MaFreeMonths.HasValue)
                    column.Item().Text($"Free MA: {quotation.MaFreeMonths} months").FontSize(10);
                if (quotation.MaAmount.HasValue)
                    column.Item().Text($"MA Cost: {quotation.MaAmount:N2} {quotation.Currency}").FontSize(10);
                if (!string.IsNullOrEmpty(quotation.MaCoverageDescription))
                    column.Item().Text($"Coverage: {quotation.MaCoverageDescription}").FontSize(10);
            }
        });
    }

    private void ComposeTerms(IContainer container, Quotation quotation)
    {
        container.Background(Colors.Grey.Lighten4).Padding(10).Column(column =>
        {
            column.Item().Text("Terms & Conditions").Bold().FontSize(10);
            column.Item().Height(5);
            column.Item().Text(quotation.TermsAndConditions).FontSize(8);
        });
    }

    private void ComposeSignatures(IContainer container, Quotation quotation)
    {
        container.PaddingTop(30).Row(row =>
        {
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Supplier").Bold().FontSize(11);
                column.Item().Height(50);
                column.Item().LineHorizontal(1);
                column.Item().Text(quotation.SupplierAuthorizedName ?? "________________________").FontSize(10);
                if (!string.IsNullOrEmpty(quotation.SupplierPosition))
                    column.Item().Text($"Position: {quotation.SupplierPosition}").FontSize(9);
               column.Item().Text("Date: 1 November 2025 ").FontSize(9);
            });

            row.ConstantItem(50);

            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Customer").Bold().FontSize(11);
                column.Item().Height(50);
                column.Item().LineHorizontal(1);
                column.Item().Text(quotation.CustomerAuthorizedName ?? "________________________").FontSize(10);
                if (!string.IsNullOrEmpty(quotation.CustomerPosition))
                    column.Item().Text($"Position: {quotation.CustomerPosition}").FontSize(9);
                column.Item().Text("Date: ________________________").FontSize(9);
            });
        });
    }

    private void ComposeFooter(IContainer container, Quotation quotation)
    {
        container.Column(column =>
        {
            if (!string.IsNullOrEmpty(quotation.ConfidentialityNotice))
            {
                column.Item().Text(quotation.ConfidentialityNotice).FontSize(8).FontColor(Colors.Grey.Medium);
            }

        column.Item()
            .ShowIf(ctx => ctx.TotalPages > 1) 
            .AlignCenter()
            .Text(text =>
            {
                text.Span("Page ").FontSize(8);
                text.CurrentPageNumber().FontSize(8);
                text.Span(" of ").FontSize(8);
                text.TotalPages().FontSize(8);
            });
        });
    }
}
