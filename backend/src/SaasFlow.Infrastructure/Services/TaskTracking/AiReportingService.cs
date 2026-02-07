using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using SaasFlow.Core.Entities.TaskTracking;
using SaasFlow.Core.Interfaces.TaskTracking;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using QuestPDF.Drawing;

namespace SaasFlow.Infrastructure.Services.TaskTracking;

public class AiReportingService : IAiReportingService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AiReportingService> _logger;
    private readonly HttpClient _httpClient;

    public AiReportingService(AppDbContext context, IConfiguration configuration, ILogger<AiReportingService> logger)
    {
        _context = context;
        _configuration = configuration;
        _logger = logger;
        _httpClient = new HttpClient();
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public async Task<byte[]> GenerateTaskSummaryReportAsync(int companyId, int userId)
    {
        // 1. Fetch Task Data (Last 7 Days)
        var sevenDaysAgo = DateTime.UtcNow.AddDays(-7);
        
        // Get Default Board
        var board = await _context.TaskBoards.FirstOrDefaultAsync(b => b.CompanyId == companyId);
        if (board == null) throw new InvalidOperationException("No task board found for this company.");

        var tasks = await _context.TaskItems
            .Include(t => t.Owner)
            .Include(t => t.Column)
            .Where(t => t.BoardId == board.Id &&
                        (t.CreatedAt >= sevenDaysAgo || 
                         (t.CompletedAt != null && t.CompletedAt >= sevenDaysAgo) ||
                         t.Column.SystemType == SaasFlow.Core.Enums.TaskColumnType.InProgress))
            .ToListAsync();

        // 1.1 Identify Inactive Users (No tasks created/completed/in-progress)
        var allUsers = await _context.Users
            .Where(u => u.CompanyId == companyId) // Assuming IsActive or similar check if available, otherwise just all company users
            .Select(u => u.FullName)
            .ToListAsync();

        var activeUserNames = tasks
            .Where(t => t.Owner != null)
            .Select(t => t.Owner!.FullName)
            .Distinct()
            .ToHashSet();

        var inactiveUsers = allUsers
            .Where(u => !activeUserNames.Contains(u))
            .ToList();

        if (!tasks.Any())
        {
            return GeneratePdf("No tasks found in the last 7 days.");
        }

        // 2. Prepare Prompt
        var prompt = BuildPrompt(tasks, inactiveUsers);

        // 3. Call OpenAI
        var summary = await GetOpenAiSummaryAsync(prompt);

        // 4. Generate PDF
        return GeneratePdf(summary, tasks);
    }

    private string BuildPrompt(List<TaskItem> tasks, List<string> inactiveUsers)
    {
        var sb = new StringBuilder();
        sb.AppendLine(@"You are a senior delivery manager and executive assistant.
You specialize in summarizing software development task boards for last 7 days
into clear, concise weekly reports for directors and executives.

Your writing style:
- Professional but human
- Clear, structured, easy to scan
- Focus on outcomes, risks, and next actions
- Avoid technical jargon unless necessary
");
        sb.AppendLine(@"กรุณาสรุปเป็น “Executive Weekly Insight Brief” โดยใช้โครงสร้างดังนี้:
1. Project & Focus Area
- ระบุชื่อ Project / Product ที่ทีมกำลังทำอยู่
- สรุปว่าในสัปดาห์นี้ทีมโฟกัสเรื่องใดเป็นหลัก
  (เช่น Feature ใหม่, ปรับปรุงระบบ, แก้ไขปัญหาหน้างาน, สนับสนุนลูกค้า)

2. Delivery Snapshot
- จำนวนงานทั้งหมด
- งานที่ปิดได้ในสัปดาห์นี้
- งานที่ยังดำเนินการอยู่
- สรุประดับพลังการส่งมอบของทีม
  (เช่น เดินหน้าได้ดี / ปริมาณงานหนาแน่น / ควรติดตามบางจุด)

3. Ongoing Work & Near-Term Outlook
- กลุ่มงานที่ยังทำอยู่ 
- ระบุงานที่มี Target Date ใกล้เข้ามา
- ภาพรวมว่างานกำลังไหลไปได้ตามแผนหรือไม่

4. Attention & Support Signals
- จุดที่ควรให้ความสนใจเป็นพิเศษ เช่น:
  • งานขนาดใหญ่หลายชิ้นในกลุ่มเดียวกัน
  • ภาระงานที่อาจกระจุกตัว
- หากไม่พบความเสี่ยง ให้ระบุ:
  “ไม่พบงานที่ Blocked หรือสัญญาณความเสี่ยงเชิงโครงสร้างในสัปดาห์นี้”

5. Team Workload & Engagement View
- สะท้อนภาพรวมการมีส่วนร่วมของทีมราย Owner
- อธิบายน้ำหนักงานในเชิงคุณภาพ (สูง / ปกติ / เบา)
- หากพบ Owner ที่มีความเคลื่อนไหวน้อย:
  • อย่าใช้ถ้อยคำเชิงลบ
  • ให้เขียนในมุมมองการสนับสนุน เช่น
    “อาจอยู่ระหว่างรอปัจจัยบางอย่าง หรือมีภารกิจอื่นร่วมด้วย ซึ่งสามารถติดตามเพื่อช่วยสนับสนุนได้”

6. Management Focus for Next Week
- งานหรือกลุ่มงานที่ควรให้ความสำคัญในสัปดาห์ถัดไป
- ข้อเสนอแนะเชิงบริหาร เช่น:
  • จุดที่ควรเร่ง
  • จุดที่ควรช่วยปลดล็อก
  • การจัดสมดุลภาระงานของทีมในแต่ละ Project

เงื่อนไข:
- เขียนเป็นภาษาไทย
- ใช้โทน Executive / Director
- เป็น Insight เพื่อการตัดสินใจ ไม่ใช่รายงานตรวจสอบ
- หลีกเลี่ยงการตำหนิรายบุคคล
- ไม่ต้องอธิบายโครงสร้าง JSON
- ไม่ต้องลงรายละเอียดเชิงเทคนิค
- ความยาวกระชับ อ่านจบภายใน 3–5 นาที");
        sb.AppendLine();

        sb.AppendLine("Task Data:");

        foreach (var t in tasks)
        {
            var status = t.Column.Name;
            var owner = t.Owner?.FullName ?? "Unassigned";
            var date = t.CompletedAt.HasValue ? $"Completed: {t.CompletedAt.Value:yyyy-MM-dd}" : $"Created: {t.CreatedAt:yyyy-MM-dd}";
            var blocked = t.IsBlocked ? $"(BLOCKED: {t.BlockerReason})" : "";
            var project = !string.IsNullOrEmpty(t.ProjectName) ? $"[Project: {t.ProjectName}] " : "";
            
            sb.AppendLine($"- {project}[{status}] {t.Objective} (Owner: {owner}) {date} {blocked}");
        }

        if (inactiveUsers.Any())
        {
            sb.AppendLine();
            sb.AppendLine("Inactive Members (No active tasks in this period):");
            foreach (var user in inactiveUsers)
            {
                sb.AppendLine($"- {user}");
            }
            sb.AppendLine("Note: Please mention these inactive members in 'Team Contribution Summary' or 'Risk & Attention Points' as appropriate (e.g., availability check needed).");
        }

        return sb.ToString();
    }

    private async Task<string> GetOpenAiSummaryAsync(string prompt)
    {
        var apiKey = _configuration["OpenAI:ApiKey"];
        if (string.IsNullOrEmpty(apiKey))
        {
            return "OpenAI API Key is missing in configuration. Please configure 'OpenAI:ApiKey'.";
        }

        var request = new
        {
            model = "gpt-4o", // or gpt-3.5-turbo
            messages = new[]
            {
                new { role = "system", content = "You are a helpful project management assistant." },
                new { role = "user", content = prompt }
            }
        };

        var requestMessage = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/chat/completions");
        requestMessage.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
        requestMessage.Content = new StringContent(JsonSerializer.Serialize(request), Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.SendAsync(requestMessage);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogError($"OpenAI API Error: {response.StatusCode} - {error}");
                return $"Failed to generate summary. OpenAI API returned {response.StatusCode}.";
            }

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            var content = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            return content ?? "No summary generated.";
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling OpenAI API");
            return "An error occurred while communicating with the AI service.";
        }
    }

    private byte[] GeneratePdf(string summary, List<TaskItem>? tasks = null)
    {
        QuestPDF.Settings.License = LicenseType.Community;
        
        // Register Fonts
        try 
        {
            var fontPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Resources", "fonts");
            var regularFont = Path.Combine(fontPath, "Kanit-Regular.ttf");
            var boldFont = Path.Combine(fontPath, "Kanit-Bold.ttf");

            if (File.Exists(regularFont)) FontManager.RegisterFont(File.OpenRead(regularFont));
            if (File.Exists(boldFont)) FontManager.RegisterFont(File.OpenRead(boldFont));
        }
        catch (Exception ex)
        {
            // Log or ignore if already registered/failed - we don't want to crash just for fonts if possible, 
            // though without it Thai won't render. 
            Console.WriteLine($"Font registration failed: {ex.Message}");
        }

        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontFamily("Kanit").FontSize(11));

                page.Header()
                    .Text("Weekly Task Summary Report")
                    .SemiBold().FontSize(20).FontColor(Colors.Blue.Medium);

                page.Content()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Item().Text($"Date: {DateTime.UtcNow:yyyy-MM-dd}").FontSize(10).FontColor(Colors.Grey.Medium);
                        x.Item().PaddingBottom(5);
                        x.Item().LineHorizontal(1).LineColor(Colors.Grey.Lighten1);
                        x.Item().PaddingBottom(10);

                        x.Item().Text("AI Generated Summary").Bold().FontSize(14);
                        
                        // Parse and render Markdown-like summary
                        var lines = summary.Split(new[] { "\r\n", "\r", "\n" }, StringSplitOptions.None);
                        foreach (var line in lines)
                        {
                            if (string.IsNullOrWhiteSpace(line))
                            {
                                x.Item().PaddingBottom(5);
                                continue;
                            }

                            if (line.StartsWith("### "))
                            {
                                x.Item().PaddingTop(10).Text(line.Substring(4)).Bold().FontSize(13);
                            }
                            else if (line.StartsWith("## "))
                            {
                                x.Item().PaddingTop(10).Text(line.Substring(3)).Bold().FontSize(14);
                            }
                            else if (line.StartsWith("# "))
                            {
                                x.Item().PaddingTop(15).Text(line.Substring(2)).Bold().FontSize(16);
                            }
                            else if (System.Text.RegularExpressions.Regex.IsMatch(line, @"^\d+\.\s"))
                            {
                                // Numbered list / Header sections (e.g. 1. Executive Summary)
                                x.Item().PaddingTop(8).Text(line).Bold().FontSize(12);
                            }
                            else
                            {
                                // Handle bold text (**text**) within the line
                                x.Item().Text(text =>
                                {
                                    var parts = line.Split("**");
                                    for (int i = 0; i < parts.Length; i++)
                                    {
                                        if (i % 2 == 1) // Odd parts are bold
                                        {
                                            text.Span(parts[i]).Bold();
                                        }
                                        else
                                        {
                                            text.Span(parts[i]);
                                        }
                                    }
                                });
                            }
                        }
                        
                        x.Item().PaddingVertical(20);

                        if (tasks != null && tasks.Any())
                        {
                            x.Item().Text("Task Statistics").Bold().FontSize(14);
                            x.Item().Table(table =>
                            {
                                table.ColumnsDefinition(columns =>
                                {
                                    columns.RelativeColumn(3); // Objective
                                    columns.RelativeColumn(1); // Status
                                    columns.RelativeColumn(1); // Owner
                                });

                                table.Header(header =>
                                {
                                    header.Cell().Element(CellStyle).Text("Objective");
                                    header.Cell().Element(CellStyle).Text("Status");
                                    header.Cell().Element(CellStyle).Text("Owner");

                                    static IContainer CellStyle(IContainer container)
                                    {
                                        return container.DefaultTextStyle(x => x.SemiBold()).PaddingVertical(5).BorderBottom(1).BorderColor(Colors.Black);
                                    }
                                });

                                foreach (var task in tasks.Take(20)) // Limit to 20 to avoid overflow in simple view
                                {
                                    table.Cell().Element(CellStyle).Text(task.Objective);
                                    table.Cell().Element(CellStyle).Text(task.Column.Name);
                                    table.Cell().Element(CellStyle).Text(task.Owner?.FullName ?? "-");

                                    static IContainer CellStyle(IContainer container)
                                    {
                                        return container.PaddingVertical(2).BorderBottom(1).BorderColor(Colors.Grey.Lighten2);
                                    }
                                }
                            });
                             
                             if (tasks.Count > 20)
                             {
                                 x.Item().PaddingTop(10).Text($"... and {tasks.Count - 20} more tasks.");
                             }
                        }
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("Generated by SaasFlow AI");
                    });
            });
        }).GeneratePdf();
    }
}
