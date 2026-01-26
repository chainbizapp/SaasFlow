namespace LeaveFlow.Core.DTOs.Finance;

public class SalesReportDto
{
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
    public List<SalesReportItemDto> Items { get; set; } = new();
    
    public decimal TotalSales { get; set; }
    public decimal TotalVat { get; set; }
    public decimal TotalWht { get; set; }
    public decimal TotalGrand { get; set; }
}

public class SalesReportItemDto
{
    public DateTime Date { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string Reference { get; set; } = string.Empty;
    
    public decimal Subtotal { get; set; }
    public decimal VatAmount { get; set; }
    public decimal WhtAmount { get; set; }
    public decimal GrandTotal { get; set; }
    
    public string Status { get; set; } = string.Empty;
}
