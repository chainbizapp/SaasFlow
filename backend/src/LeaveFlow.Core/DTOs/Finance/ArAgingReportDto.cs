namespace LeaveFlow.Core.DTOs.Finance;

public class ArAgingReportDto
{
    public DateTime AsOfDate { get; set; }
    public List<ArAgingItemDto> Items { get; set; } = new();
    
    // Totals
    public decimal TotalCurrent { get; set; }
    public decimal Total1To30 { get; set; }
    public decimal Total31To60 { get; set; }
    public decimal Total61To90 { get; set; }
    public decimal TotalOver90 { get; set; }
    public decimal TotalOutstanding { get; set; }
}

public class ArAgingItemDto
{
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    
    public decimal Current { get; set; }
    public decimal Days1To30 { get; set; }
    public decimal Days31To60 { get; set; }
    public decimal Days61To90 { get; set; }
    public decimal DaysOver90 { get; set; }
    public decimal Total { get; set; }
}
