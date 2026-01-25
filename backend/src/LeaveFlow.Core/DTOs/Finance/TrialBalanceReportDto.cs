namespace LeaveFlow.Core.DTOs.Finance;

public class TrialBalanceReportDto
{
    public DateTime AsOfDate { get; set; }
    public List<TrialBalanceItemDto> Items { get; set; } = new();
    public decimal TotalDebit { get; set; }
    public decimal TotalCredit { get; set; }
}

public class TrialBalanceItemDto
{
    public int AccountId { get; set; }
    public string AccountCode { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public decimal Debit { get; set; }
    public decimal Credit { get; set; }
    public decimal Balance { get; set; } // Signed? Or just net? Usually TB shows Debit/Credit col.
    // If we show Debit/Credit columns separately:
    // If Balance > 0 (Debit), put in Debit. If < 0 (Credit), put in Credit.
}
