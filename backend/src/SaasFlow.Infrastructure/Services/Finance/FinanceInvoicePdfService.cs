using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Interfaces;
using SaasFlow.Core.Interfaces.Finance;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System.Globalization;

namespace SaasFlow.Infrastructure.Services.Finance;

public class FinanceInvoicePdfService : IFinanceInvoicePdfService
{
    private readonly INumberToWordsService _numberToWords;
    private readonly string _webRootPath;

    public FinanceInvoicePdfService(INumberToWordsService numberToWords, string webRootPath)
    {
        _numberToWords = numberToWords;
        _webRootPath = webRootPath;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public Task<byte[]> GenerateAsync(FinanceInvoice invoice)
    {
        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Element(c => ComposeHeader(c, invoice));
                page.Content().Element(c => ComposeContent(c, invoice));
                // page.Footer().Element(c => ComposeFooter(c, invoice)); // Footer if needed
            });
        });

        return Task.FromResult(document.GeneratePdf());
    }

    private void ComposeHeader(IContainer container, FinanceInvoice invoice)
    {
        container.Row(row =>
        {
            // Left: Company Info & Logo
            row.RelativeItem().Row(companyRow => 
            {
                // Logo (if available)
                if (!string.IsNullOrEmpty(invoice.Company?.LogoUrl))
                {
                    try 
                    {
                        var fullLogoPath = Path.Combine(_webRootPath, invoice.Company.LogoUrl.TrimStart('/'));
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
                    column.Item().Text(invoice.Company?.Name ?? "Company Name").FontSize(16).Bold().FontColor(Colors.Blue.Darken2);
                    column.Item().Text("(Head Office)").FontSize(10).Bold().FontColor(Colors.Blue.Darken2);
                    
                    // Address
                    if (!string.IsNullOrEmpty(invoice.Company?.Address))
                        column.Item().Text(invoice.Company.Address).FontSize(9);
                    
                    // Tax ID
                    if (!string.IsNullOrEmpty(invoice.Company?.TaxId))
                         column.Item().Text($"Tax ID: {invoice.Company.TaxId}").FontSize(9);
                    
                    // Phone
                     if (!string.IsNullOrEmpty(invoice.Company?.Phone))
                        column.Item().Text($"Phone: {invoice.Company.Phone}").FontSize(9);
                });
            });

            // Right: Invoice Details
            row.ConstantItem(200).Column(column =>
            {
                column.Item().AlignRight().Text("INVOICE").FontSize(24).Bold().FontColor(Colors.Blue.Darken2);
                column.Item().AlignRight().Text($"No: {invoice.InvoiceNumber}").FontSize(10).Bold();
                var issueDate = invoice.IssueDate.ToLocalTime();
                var dueDate = invoice.DueDate.ToLocalTime();
                
                column.Item().AlignRight().Text($"Date: {issueDate.ToString("d MMMM yyyy", CultureInfo.InvariantCulture)}").FontSize(9);
                column.Item().AlignRight().Text($"Due Date: {dueDate.ToString("d MMMM yyyy", CultureInfo.InvariantCulture)}").FontSize(9);
                column.Item().AlignRight().Text($"Status: {invoice.Status}").FontSize(9).Bold();
            });
        });
    }

    private void ComposeContent(IContainer container, FinanceInvoice invoice)
    {
        container.Column(column =>
        {
            column.Spacing(15);
                column.Item().Height(5);
            // Customer Info Section
            column.Item().Element(c => ComposeCustomerInfo(c, invoice));

            // Reference Info (e.g. Quotation Ref/Project)
            if (!string.IsNullOrEmpty(invoice.ReferenceNo) || invoice.Quotation != null)
            {
                column.Item().Element(c => ComposeReferenceInfo(c, invoice));
            }

            // Line Items Table
            column.Item().Element(c => ComposeTable(c, invoice));

            // Price Summary
            column.Item().Element(c => ComposeTotals(c, invoice));
            
            // Notes
            column.Item().Element(c => ComposeNotes(c, invoice));
            
            // Signatures
            column.Item().Element(c => ComposeSignatures(c, invoice));
        });
    }

    private void ComposeCustomerInfo(IContainer container, FinanceInvoice invoice)
    {

        container.Background(Colors.Grey.Lighten4).Padding(10).Column(column =>
        {
            column.Item().Text("Bill To").Bold().FontSize(11).FontColor(Colors.Blue.Darken2);
            
            column.Item().Row(row =>
            {
                row.RelativeItem().Column(subColumn =>
                {
                    if (invoice.Customer != null)
                    {
                        subColumn.Item().Text(invoice.Customer.ContactName).FontSize(9);
                        subColumn.Item().Text(invoice.Customer.CompanyName).Bold();
                        subColumn.Item().Text(invoice.Customer.Address).FontSize(9);
                        if (!string.IsNullOrEmpty(invoice.Customer.TaxId))
                            subColumn.Item().Text($"Tax ID: {invoice.Customer.TaxId}").FontSize(9);
                        
                        if (!string.IsNullOrEmpty(invoice.Customer.ContactPhone) || !string.IsNullOrEmpty(invoice.Customer.ContactEmail))
                        {
                            var contactText = string.Join(" | ", new[] { invoice.Customer.ContactPhone, invoice.Customer.ContactEmail }.Where(s => !string.IsNullOrEmpty(s)));
                            subColumn.Item().Text(contactText).FontSize(9);
                        }
                    }
                    else
                    {
                        subColumn.Item().Text($"Customer ID: {invoice.CustomerId}").Italic();
                    }
                });

                // Optional: Show specific contact if different from main customer contact
                if (!string.IsNullOrEmpty(invoice.ContactName) && invoice.ContactName != invoice.Customer?.ContactName)
                {
                    row.RelativeItem().Column(subColumn =>
                    {
                        //subColumn.Item().Text("Contact Sales").Bold().FontSize(9);
                        subColumn.Item().Text($"Contact Person: {invoice.ContactName}").FontSize(9);
                        if (!string.IsNullOrEmpty(invoice.ContactPhone))
                            subColumn.Item().Text($"Tel: {invoice.ContactPhone}").FontSize(9);
                        if (!string.IsNullOrEmpty(invoice.ContactEmail))
                            subColumn.Item().Text($"Email: {invoice.ContactEmail}").FontSize(9);
                    });
                }
            });
        });
    }

    private void ComposeReferenceInfo(IContainer container, FinanceInvoice invoice)
    {
        container.Background(Colors.Blue.Lighten5).Padding(10).Row(row =>
        {
            row.ConstantItem(100).Text("Reference").Bold().FontSize(11);
            
            row.RelativeItem().Column(col => 
            {
                if (!string.IsNullOrEmpty(invoice.ReferenceNo))
                    col.Item().Text(invoice.ReferenceNo);
                
                // If loaded
                if (invoice.Quotation != null && !string.IsNullOrEmpty(invoice.Quotation.ProjectName))
                     col.Item().Text($"Project: {invoice.Quotation.ProjectName}");
            });
        });
    }

    private void ComposeTable(IContainer container, FinanceInvoice invoice)
    {
        container.Table(table =>
        {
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
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("No.").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Description").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Qty").FontColor(Colors.White).FontSize(9).AlignRight();
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Unit").FontColor(Colors.White).FontSize(9);
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Unit Price").FontColor(Colors.White).FontSize(9).AlignRight();
                header.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Amount").FontColor(Colors.White).FontSize(9).AlignRight();
            });

            var index = 1;
            foreach (var item in invoice.LineItems)
            {
                var bgColor = index % 2 == 0 ? Colors.Grey.Lighten5 : Colors.White;
                
                table.Cell().Background(bgColor).Padding(5).Text(index.ToString()).FontSize(9);
                table.Cell().Background(bgColor).Padding(5).Text(item.Description).FontSize(9);
                table.Cell().Background(bgColor).Padding(5).Text(item.Quantity.ToString("N0")).FontSize(9).AlignRight();
                table.Cell().Background(bgColor).Padding(5).Text(item.Unit ?? "").FontSize(9);
                table.Cell().Background(bgColor).Padding(5).Text(item.UnitPrice.ToString("N2")).FontSize(9).AlignRight();
                table.Cell().Background(bgColor).Padding(5).Text(item.LineTotal.ToString("N2")).FontSize(9).AlignRight();
                
                index++;
            }
        });
    }

    private void ComposeTotals(IContainer container, FinanceInvoice invoice)
    {
        container.Row(row =>
        {
            row.RelativeItem(2).Column(column =>
            {
                // Amount in words
                column.Item().Text("Amount in Words:").Bold().FontSize(10);
                // Hardcoded currency THB for invoice for now, or match Quotation logic
                column.Item().Text(_numberToWords.ConvertToEnglish(invoice.GrandTotal, "THB")).FontSize(7);
                column.Item().Text(_numberToWords.ConvertToThai(invoice.GrandTotal, "THB")).FontSize(7);
            });

            row.RelativeItem(1).AlignRight().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn();
                    columns.ConstantColumn(100);
                });

                table.Cell().Padding(3).Text("Subtotal:").AlignRight();
                table.Cell().Padding(3).Text($"{invoice.Subtotal:N2} THB").AlignRight();

                if (invoice.DiscountValue > 0)
                {
                    table.Cell().Padding(3).Text("Discount:").AlignRight();
                    table.Cell().Padding(3).Text($"-{invoice.DiscountValue:N2}").AlignRight().FontColor(Colors.Red.Medium);
                }

                table.Cell().Padding(3).Text("Before VAT:").AlignRight();
                table.Cell().Padding(3).Text($"{invoice.TotalBeforeVat:N2} THB").AlignRight();

                if (invoice.VatRate == 0)
                {
                    table.Cell().Padding(3).Text($"VAT :").AlignRight();
                }
                else{

                    table.Cell().Padding(3).Text($"VAT ({invoice.VatRate:0}%):").AlignRight();
                }
                    table.Cell().Padding(3).Text($"{invoice.VatAmount:N2} THB").AlignRight();

                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text("Grand Total:").Bold().FontColor(Colors.White).AlignRight();
                table.Cell().Background(Colors.Blue.Darken2).Padding(5).Text($"{invoice.GrandTotal:N2} THB").Bold().FontColor(Colors.White).AlignRight();
                
                if (invoice.WhtAmount > 0)
                {
                     table.Cell().Padding(3).Text($"WHT ({invoice.WhtRate:0}%):").FontSize(8).AlignRight();
                     table.Cell().Padding(3).Text($"{invoice.WhtAmount:N2}").FontSize(8).AlignRight();
                }
            });
        });
    }

    private void ComposeNotes(IContainer container, FinanceInvoice invoice)
    {
        container.Column(column =>
        {
            column.Item().Text("Notes / Payment Terms").Bold().FontSize(10);
            column.Item().Height(5);
            column.Item().Text(invoice.Notes).FontSize(8);
        });
    }

    private void ComposeTerms(IContainer container, FinanceInvoice invoice)
    {
        container.Background(Colors.Grey.Lighten4).Padding(10).Column(column =>
        {
            column.Item().Text("Terms & Conditions").Bold().FontSize(10);
            column.Item().Height(5);
            column.Item().Text(invoice.TermsAndConditions).FontSize(8);
        });
    }

    private void ComposeSignatures(IContainer container, FinanceInvoice invoice)
    {
        container.PaddingTop(30).Row(row =>
        {
            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Supplier").Bold().FontSize(11);
                
                // Display signature image if available
                if (!string.IsNullOrEmpty(invoice.Company?.SignatureUrl))
                {
                    try 
                    {
                        var fullSignaturePath = Path.Combine(_webRootPath, invoice.Company.SignatureUrl.TrimStart('/'));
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
                    column.Item().Height(50);
                }

                column.Item().LineHorizontal(1);
                column.Item().Text("Authorized Signature").FontSize(10);
                column.Item().Text($"Date: {invoice.IssueDate.ToString("d MMMM yyyy", CultureInfo.InvariantCulture)}").FontSize(9);
            });

            row.ConstantItem(50);

            row.RelativeItem().Column(column =>
            {
                column.Item().Text("Customer").Bold().FontSize(11);
                column.Item().Height(50);
                column.Item().LineHorizontal(1);
                column.Item().Text("Authorized Signature").FontSize(10);
                column.Item().Text("Date: ________________________").FontSize(9);
            });
        });
    }
}
