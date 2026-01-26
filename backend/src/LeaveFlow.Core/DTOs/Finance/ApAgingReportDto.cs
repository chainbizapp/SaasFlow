namespace LeaveFlow.Core.DTOs.Finance;

public class ApAgingReportDto
{
    public DateTime AsOfDate { get; set; }
    public List<ApAgingItemDto> Items { get; set; } = new();
    
    // Totals
    public decimal TotalCurrent { get; set; }
    public decimal Total1To30 { get; set; }
    public decimal Total31To60 { get; set; }
    public decimal Total61To90 { get; set; }
    public decimal TotalOver90 { get; set; }
    public decimal TotalOutstanding { get; set; }
}

public class ApAgingItemDto
{
    public int VendorId { get; set; }
    public string VendorName { get; set; } = string.Empty;
    public string? VendorCode { get; set; }
    
    public decimal Current { get; set; }
    public decimal Days1To30 { get; set; }
    public decimal Days31To60 { get; set; }
    public decimal Days61To90 { get; set; }
    public decimal DaysOver90 { get; set; }
    public decimal Total { get; set; }
}
