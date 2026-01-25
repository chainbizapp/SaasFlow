using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces.Finance;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class TaxCalculationService : ITaxCalculationService
{
    public decimal CalculateVat(decimal amount, decimal vatRate, VatMode mode)
    {
        if (vatRate <= 0) return 0;

        return mode switch
        {
            VatMode.Exclusive => Math.Round(amount * vatRate / 100m, 2),
            // Inclusive: VAT = Total * Rate / (100 + Rate)
            VatMode.Inclusive => Math.Round(amount * vatRate / (100m + vatRate), 2),
            _ => 0
        };
    }

    public decimal CalculateWht(decimal baseAmount, decimal whtRate)
    {
        if (whtRate <= 0) return 0;
        return Math.Round(baseAmount * whtRate / 100m, 2);
    }

    public TaxCalculationResult CalculateAll(decimal amount, decimal vatRate, VatMode vatMode, decimal whtRate)
    {
        decimal netAmount;
        decimal vatAmount;

        if (vatMode == VatMode.Inclusive)
        {
            vatAmount = CalculateVat(amount, vatRate, VatMode.Inclusive);
            netAmount = amount - vatAmount;
        }
        else // Exclusive
        {
            netAmount = amount;
            vatAmount = CalculateVat(amount, vatRate, VatMode.Exclusive);
        }

        // WHT is always calculated on Net Amount (Base)
        decimal whtAmount = CalculateWht(netAmount, whtRate);
        
        // Total Amount usually means Payable Amount.
        // For Invoice (AR): Net + VAT. (WHT is deducted at payment, not from invoice total usually, or shown as 'Grand Total' vs 'Withholding Amount')
        // However, this result struct seems comprehensive. 
        // Let's define TotalAmount as Net + VAT (Gross). WHT is separate information.
        decimal totalAmount = netAmount + vatAmount;

        return new TaxCalculationResult(netAmount, vatAmount, whtAmount, totalAmount);
    }
}
