using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces.Finance;

public record TaxCalculationResult(decimal NetAmount, decimal VatAmount, decimal WhtAmount, decimal TotalAmount);

public interface ITaxCalculationService
{
    /// <summary>
    /// Calculates VAT for a given amount and mode.
    /// </summary>
    /// <param name="amount">Base amount or total amount depending on mode</param>
    /// <param name="vatRate">VAT percentage (e.g. 7)</param>
    /// <param name="mode">Inclusive or Exclusive</param>
    /// <returns>Computed VAT amount</returns>
    decimal CalculateVat(decimal amount, decimal vatRate, VatMode mode);

    /// <summary>
    /// Calculates WHT amount.
    /// </summary>
    /// <param name="baseAmount">Amount before VAT</param>
    /// <param name="whtRate">WHT percentage (e.g. 3)</param>
    /// <returns>Computed WHT amount</returns>
    decimal CalculateWht(decimal baseAmount, decimal whtRate);

    /// <summary>
    /// Performs full tax calculation breakdown for a line item or total.
    /// </summary>
    TaxCalculationResult CalculateAll(decimal amount, decimal vatRate, VatMode vatMode, decimal whtRate);
}
