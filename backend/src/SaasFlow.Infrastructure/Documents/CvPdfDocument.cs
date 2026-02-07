using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using SaasFlow.Core.Entities;

namespace SaasFlow.Infrastructure.Documents;

/// <summary>
/// QuestPDF Document for generating professional CV/Resume PDFs
/// Implements IDocument interface for QuestPDF
/// </summary>
public class CvPdfDocument : IDocument
{
    private readonly EmployeeCV _cv;

    // Color scheme for professional appearance
    private static readonly string PrimaryColor = "#4F46E5";    // Indigo
    private static readonly string SecondaryColor = "#64748B";   // Slate Gray
    private static readonly string AccentColor = "#8B5CF6";      // Purple
    private static readonly string TextColor = "#1E293B";        // Slate Dark
    private static readonly string MutedColor = "#94A3B8";       // Slate Muted

    public CvPdfDocument(EmployeeCV cv)
    {
        _cv = cv;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public DocumentMetadata GetMetadata() => new()
    {
        Title = $"CV - {_cv.Employee?.FullName ?? "Employee"}",
        Author = _cv.Employee?.FullName ?? "SaasFlow HR",
        Subject = "Professional CV/Resume",
        Creator = "SaasFlow HR System",
        Producer = "QuestPDF"
    };

    public void Compose(IDocumentContainer container)
    {
        container.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(40);
            page.DefaultTextStyle(x => x.FontSize(10).FontColor(Color.FromHex(TextColor)));

            page.Header().Element(ComposeHeader);
            page.Content().Element(ComposeContent);
            page.Footer().Element(ComposeFooter);
        });
    }

    private void ComposeHeader(IContainer container)
    {
        container.Column(column =>
        {
            // Name and Title
            column.Item().Row(row =>
            {
                row.RelativeItem().Column(nameCol =>
                {
                    nameCol.Item()
                        .Text(_cv.Employee?.FullName ?? "Employee Name")
                        .FontSize(24)
                        .Bold()
                        .FontColor(Color.FromHex(PrimaryColor));

                    if (!string.IsNullOrWhiteSpace(_cv.Title))
                    {
                        nameCol.Item()
                            .PaddingTop(4)
                            .Text(_cv.Title)
                            .FontSize(14)
                            .FontColor(Color.FromHex(SecondaryColor));
                    }
                });
            });

            // Contact Information
            column.Item().PaddingTop(10).Row(row =>
            {
                var contactItems = new List<string>();

                if (!string.IsNullOrWhiteSpace(_cv.Employee?.Email))
                    contactItems.Add($"📧 {_cv.Employee.Email}");

                if (!string.IsNullOrWhiteSpace(_cv.Employee?.Phone))
                    contactItems.Add($"📞 {_cv.Employee.Phone}");

                if (!string.IsNullOrWhiteSpace(_cv.Employee?.Address))
                    contactItems.Add($"📍 {_cv.Employee.Address}");

                row.RelativeItem().Text(string.Join("  •  ", contactItems))
                    .FontSize(9)
                    .FontColor(Color.FromHex(MutedColor));
            });

            // Separator line
            column.Item().PaddingTop(15).LineHorizontal(2).LineColor(Color.FromHex(PrimaryColor));
        });
    }

    private void ComposeContent(IContainer container)
    {
        container.PaddingTop(15).Column(column =>
        {
            column.Spacing(15);

            // Professional Summary
            if (!string.IsNullOrWhiteSpace(_cv.Summary))
            {
                column.Item().Element(c => ComposeSummary(c));
            }

            // Skills (grouped by category)
            if (_cv.Skills.Any())
            {
                column.Item().Element(c => ComposeSkills(c));
            }

            // Work Experience
            if (_cv.Experiences.Any())
            {
                column.Item().Element(c => ComposeExperiences(c));
            }

            // Education
            if (_cv.Educations.Any())
            {
                column.Item().Element(c => ComposeEducation(c));
            }

            // Languages
            if (_cv.Languages.Any())
            {
                column.Item().Element(c => ComposeLanguages(c));
            }
        });
    }

    private void ComposeSummary(IContainer container)
    {
        container.Column(column =>
        {
            column.Item().Element(c => ComposeSectionHeader(c, "Professional Summary"));
            column.Item().PaddingTop(8).Text(_cv.Summary)
                .FontSize(10)
                .LineHeight(1.4f);
        });
    }

    private void ComposeSkills(IContainer container)
    {
        container.Column(column =>
        {
            column.Item().Element(c => ComposeSectionHeader(c, "Skills & Technologies"));

            // Group skills by category
            var skillGroups = _cv.Skills
                .GroupBy(s => s.Category)
                .OrderBy(g => g.Key);

            column.Item().PaddingTop(8).Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.ConstantColumn(100);  // Category
                    columns.RelativeColumn();     // Skills
                });

                foreach (var group in skillGroups)
                {
                    table.Cell()
                        .PaddingVertical(4)
                        .Text(group.Key)
                        .Bold()
                        .FontSize(10)
                        .FontColor(Color.FromHex(SecondaryColor));

                    table.Cell()
                        .PaddingVertical(4)
                        .Text(string.Join(", ", group.Select(s => s.Name)))
                        .FontSize(10);
                }
            });
        });
    }

    private void ComposeExperiences(IContainer container)
    {
        container.Column(column =>
        {
            column.Item().Element(c => ComposeSectionHeader(c, "Work Experience"));

            foreach (var exp in _cv.Experiences.OrderBy(e => e.OrderIndex))
            {
                column.Item().PaddingTop(10).Column(expColumn =>
                {
                    // Position and Company
                    expColumn.Item().Row(row =>
                    {
                        row.RelativeItem().Column(titleCol =>
                        {
                            titleCol.Item()
                                .Text(exp.Position)
                                .Bold()
                                .FontSize(11)
                                .FontColor(Color.FromHex(TextColor));

                            titleCol.Item()
                                .Text(exp.Company)
                                .FontSize(10)
                                .FontColor(Color.FromHex(AccentColor));
                        });

                        // Dates
                        row.ConstantItem(150).AlignRight().Column(dateCol =>
                        {
                            var startDateStr = exp.StartDate.ToString("MMM yyyy");
                            var endDateStr = exp.EndDate?.ToString("MMM yyyy") ?? "Present";
                            dateCol.Item()
                                .Text($"{startDateStr} - {endDateStr}")
                                .FontSize(9)
                                .FontColor(Color.FromHex(MutedColor));

                            if (!string.IsNullOrWhiteSpace(exp.Location))
                            {
                                dateCol.Item()
                                    .Text(exp.Location)
                                    .FontSize(9)
                                    .FontColor(Color.FromHex(MutedColor));
                            }
                        });
                    });

                    // Description
                    if (!string.IsNullOrWhiteSpace(exp.Description))
                    {
                        expColumn.Item().PaddingTop(6).PaddingLeft(10).Text(text =>
                        {
                            // Parse description into bullet points if it contains newlines
                            var lines = exp.Description.Split('\n', StringSplitOptions.RemoveEmptyEntries);
                            foreach (var line in lines)
                            {
                                text.Line($"• {line.Trim()}")
                                    .FontSize(9)
                                    .LineHeight(1.3f);
                            }
                        });
                    }
                });
            }
        });
    }

    private void ComposeEducation(IContainer container)
    {
        container.Column(column =>
        {
            column.Item().Element(c => ComposeSectionHeader(c, "Education"));

            foreach (var edu in _cv.Educations.OrderBy(e => e.OrderIndex))
            {
                column.Item().PaddingTop(8).Row(row =>
                {
                    row.RelativeItem().Column(eduCol =>
                    {
                        eduCol.Item()
                            .Text(edu.Degree)
                            .Bold()
                            .FontSize(10);

                        eduCol.Item()
                            .Text(edu.Institution)
                            .FontSize(10)
                            .FontColor(Color.FromHex(SecondaryColor));
                    });

                    if (!string.IsNullOrWhiteSpace(edu.Year))
                    {
                        row.ConstantItem(100).AlignRight()
                            .Text(edu.Year)
                            .FontSize(9)
                            .FontColor(Color.FromHex(MutedColor));
                    }
                });
            }
        });
    }

    private void ComposeLanguages(IContainer container)
    {
        container.Column(column =>
        {
            column.Item().Element(c => ComposeSectionHeader(c, "Languages"));

            column.Item().PaddingTop(8).Row(row =>
            {
                foreach (var lang in _cv.Languages)
                {
                    row.AutoItem().PaddingRight(20).Column(langCol =>
                    {
                        langCol.Item()
                            .Text(lang.Name)
                            .Bold()
                            .FontSize(10);

                        langCol.Item()
                            .Text(lang.Level)
                            .FontSize(9)
                            .FontColor(Color.FromHex(MutedColor));
                    });
                }
            });
        });
    }

    private void ComposeSectionHeader(IContainer container, string title)
    {
        container.Row(row =>
        {
            row.AutoItem()
                .Background(Color.FromHex(PrimaryColor))
                .Padding(6)
                .PaddingHorizontal(12)
                .Text(title)
                .Bold()
                .FontSize(11)
                .FontColor(Colors.White);

            row.RelativeItem()
                .AlignMiddle()
                .PaddingLeft(10)
                .LineHorizontal(1)
                .LineColor(Color.FromHex("#E2E8F0"));
        });
    }

    private void ComposeFooter(IContainer container)
    {
        container.AlignCenter().Text(text =>
        {
            text.Span("Page ").FontSize(8).FontColor(Color.FromHex(MutedColor));
            text.CurrentPageNumber().FontSize(8).FontColor(Color.FromHex(MutedColor));
            text.Span(" of ").FontSize(8).FontColor(Color.FromHex(MutedColor));
            text.TotalPages().FontSize(8).FontColor(Color.FromHex(MutedColor));
        });
    }
}
