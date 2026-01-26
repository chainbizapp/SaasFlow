using ClosedXML.Excel;
using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces.Finance;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class ReportExportService : IReportExportService
{
    public byte[] ExportArAgingToExcel(ArAgingReportDto report)
    {
        using var workbook = new XLWorkbook();
        var worksheet = workbook.Worksheets.Add("AR Aging");
        
        // Header
        worksheet.Cell(1, 1).Value = $"AR Aging Report - As of {report.AsOfDate:d}";
        worksheet.Range(1, 1, 1, 8).Merge().Style.Font.Bold = true;
        
        int row = 3;
        worksheet.Cell(row, 1).Value = "Customer";
        worksheet.Cell(row, 2).Value = "Current";
        worksheet.Cell(row, 3).Value = "1-30 Days";
        worksheet.Cell(row, 4).Value = "31-60 Days";
        worksheet.Cell(row, 5).Value = "61-90 Days";
        worksheet.Cell(row, 6).Value = "> 90 Days";
        worksheet.Cell(row, 7).Value = "Total";
        worksheet.Range(row, 1, row, 7).Style.Font.Bold = true;
        
        row++;
        foreach (var item in report.Items)
        {
            worksheet.Cell(row, 1).Value = item.CustomerName;
            worksheet.Cell(row, 2).Value = item.Current;
            worksheet.Cell(row, 3).Value = item.Days1To30;
            worksheet.Cell(row, 4).Value = item.Days31To60;
            worksheet.Cell(row, 5).Value = item.Days61To90;
            worksheet.Cell(row, 6).Value = item.DaysOver90;
            worksheet.Cell(row, 7).Value = item.Total;
            row++;
        }
        
        // Total Row
        worksheet.Cell(row, 1).Value = "TOTAL";
        worksheet.Cell(row, 2).Value = report.TotalCurrent;
        worksheet.Cell(row, 3).Value = report.Total1To30;
        worksheet.Cell(row, 4).Value = report.Total31To60;
        worksheet.Cell(row, 5).Value = report.Total61To90;
        worksheet.Cell(row, 6).Value = report.TotalOver90;
        worksheet.Cell(row, 7).Value = report.TotalOutstanding;
        worksheet.Range(row, 1, row, 7).Style.Font.Bold = true;
        
        worksheet.Columns().AdjustToContents();
        
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    public byte[] ExportApAgingToExcel(ApAgingReportDto report)
    {
         using var workbook = new XLWorkbook();
        var worksheet = workbook.Worksheets.Add("AP Aging");
        
        // Header
        worksheet.Cell(1, 1).Value = $"AP Aging Report - As of {report.AsOfDate:d}";
        worksheet.Range(1, 1, 1, 8).Merge().Style.Font.Bold = true;
        
        int row = 3;
        worksheet.Cell(row, 1).Value = "Vendor";
        worksheet.Cell(row, 2).Value = "Current";
        worksheet.Cell(row, 3).Value = "1-30 Days";
        worksheet.Cell(row, 4).Value = "31-60 Days";
        worksheet.Cell(row, 5).Value = "61-90 Days";
        worksheet.Cell(row, 6).Value = "> 90 Days";
        worksheet.Cell(row, 7).Value = "Total";
        worksheet.Range(row, 1, row, 7).Style.Font.Bold = true;
        
        row++;
        foreach (var item in report.Items)
        {
            worksheet.Cell(row, 1).Value = item.VendorName;
            worksheet.Cell(row, 2).Value = item.Current;
            worksheet.Cell(row, 3).Value = item.Days1To30;
            worksheet.Cell(row, 4).Value = item.Days31To60;
            worksheet.Cell(row, 5).Value = item.Days61To90;
            worksheet.Cell(row, 6).Value = item.DaysOver90;
            worksheet.Cell(row, 7).Value = item.Total;
            row++;
        }
        
        // Total Row
        worksheet.Cell(row, 1).Value = "TOTAL";
        worksheet.Cell(row, 2).Value = report.TotalCurrent;
        worksheet.Cell(row, 3).Value = report.Total1To30;
        worksheet.Cell(row, 4).Value = report.Total31To60;
        worksheet.Cell(row, 5).Value = report.Total61To90;
        worksheet.Cell(row, 6).Value = report.TotalOver90;
        worksheet.Cell(row, 7).Value = report.TotalOutstanding;
        worksheet.Range(row, 1, row, 7).Style.Font.Bold = true;
        
        worksheet.Columns().AdjustToContents();
        
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    public byte[] ExportTrialBalanceToExcel(TrialBalanceReportDto report)
    {
        using var workbook = new XLWorkbook();
        var worksheet = workbook.Worksheets.Add("Trial Balance");
        
        var dateStr = report.AsOfDate.ToString("yyyy-MM-dd");
        worksheet.Cell(1, 1).Value = $"Trial Balance - As of {dateStr}";
        worksheet.Range(1, 1, 1, 4).Merge().Style.Font.Bold = true;
        
        int row = 3;
        worksheet.Cell(row, 1).Value = "Account Code";
        worksheet.Cell(row, 2).Value = "Account Name";
        worksheet.Cell(row, 3).Value = "Debit";
        worksheet.Cell(row, 4).Value = "Credit";
        worksheet.Range(row, 1, row, 4).Style.Font.Bold = true;
        
        row++;
        foreach (var item in report.Items)
        {
            worksheet.Cell(row, 1).Value = item.AccountCode;
            worksheet.Cell(row, 2).Value = item.AccountName;
            worksheet.Cell(row, 3).Value = item.Debit == 0 ? "" : item.Debit;
            worksheet.Cell(row, 4).Value = item.Credit == 0 ? "" : item.Credit;
            
            // Format numbers
            worksheet.Cell(row, 3).Style.NumberFormat.Format = "#,##0.00";
            worksheet.Cell(row, 4).Style.NumberFormat.Format = "#,##0.00";
            row++;
        }
        
        // Totals
        worksheet.Cell(row, 1).Value = "TOTAL";
        worksheet.Range(row, 1, row, 2).Merge().Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Right;
        
        worksheet.Cell(row, 3).Value = report.TotalDebit;
        worksheet.Cell(row, 4).Value = report.TotalCredit;
        worksheet.Range(row, 1, row, 4).Style.Font.Bold = true;
         worksheet.Cell(row, 3).Style.NumberFormat.Format = "#,##0.00";
         worksheet.Cell(row, 4).Style.NumberFormat.Format = "#,##0.00";

        worksheet.Columns().AdjustToContents();
        
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    public byte[] ExportSalesToExcel(SalesReportDto report)
    {
         using var workbook = new XLWorkbook();
        var worksheet = workbook.Worksheets.Add("Sales Report");
        
        worksheet.Cell(1, 1).Value = $"Sales Report - {report.FromDate:d} to {report.ToDate:d}";
        worksheet.Range(1, 1, 1, 8).Merge().Style.Font.Bold = true;
        
        int row = 3;
        worksheet.Cell(row, 1).Value = "Date";
        worksheet.Cell(row, 2).Value = "Inv No";
        worksheet.Cell(row, 3).Value = "Customer";
        worksheet.Cell(row, 4).Value = "Reference";
        worksheet.Cell(row, 5).Value = "Status";
        worksheet.Cell(row, 6).Value = "Subtotal";
        worksheet.Cell(row, 7).Value = "VAT";
        worksheet.Cell(row, 8).Value = "Total";
        worksheet.Range(row, 1, row, 8).Style.Font.Bold = true;
        
        row++;
        foreach (var item in report.Items)
        {
            worksheet.Cell(row, 1).Value = item.Date;
            worksheet.Cell(row, 2).Value = item.InvoiceNumber;
            worksheet.Cell(row, 3).Value = item.CustomerName;
            worksheet.Cell(row, 4).Value = item.Reference;
            worksheet.Cell(row, 5).Value = item.Status;
            
            worksheet.Cell(row, 6).Value = item.Subtotal;
            worksheet.Cell(row, 7).Value = item.VatAmount;
            worksheet.Cell(row, 8).Value = item.GrandTotal;
            
             worksheet.Range(row, 6, row, 8).Style.NumberFormat.Format = "#,##0.00";
            row++;
        }
        
         // Totals
        worksheet.Cell(row, 1).Value = "TOTAL";
        worksheet.Range(row, 1, row, 5).Merge().Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Right;
        
        worksheet.Cell(row, 6).Value = report.TotalSales;
        worksheet.Cell(row, 7).Value = report.TotalVat;
        worksheet.Cell(row, 8).Value = report.TotalGrand;
        worksheet.Range(row, 1, row, 8).Style.Font.Bold = true;
         worksheet.Range(row, 6, row, 8).Style.NumberFormat.Format = "#,##0.00";
        
        worksheet.Columns().AdjustToContents();
        
        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}
