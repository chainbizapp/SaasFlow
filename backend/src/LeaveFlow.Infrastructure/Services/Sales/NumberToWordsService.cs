using LeaveFlow.Core.Interfaces;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Converts decimal amounts to Thai and English words
/// Used for displaying amounts in words on quotations
/// </summary>
public class NumberToWordsService : INumberToWordsService
{
    private static readonly string[] ThaiUnits = { "", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า" };
    private static readonly string[] ThaiPositions = { "", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน", "ล้าน" };
    
    private static readonly string[] EnglishUnits = { "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen" };
    private static readonly string[] EnglishTens = { "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety" };

    /// <inheritdoc />
    public string ConvertToThai(decimal amount, string currency = "THB")
    {
        if (amount == 0)
            return "ศูนย์บาทถ้วน";

        var baht = (long)Math.Truncate(amount);
        var satang = (int)Math.Round((amount - baht) * 100);

        var result = "";
        
        if (baht > 0)
        {
            result = ConvertIntegerToThai(baht) + GetThaiCurrencyName(currency);
        }

        if (satang > 0)
        {
            result += ConvertIntegerToThai(satang) + "สตางค์";
        }
        else if (baht > 0)
        {
            result += "ถ้วน";
        }

        return result;
    }

    /// <inheritdoc />
    public string ConvertToEnglish(decimal amount, string currency = "THB")
    {
        if (amount == 0)
            return "Zero " + GetEnglishCurrencyName(currency) + " Only";

        var wholePart = (long)Math.Truncate(amount);
        var decimalPart = (int)Math.Round((amount - wholePart) * 100);

        var result = "";

        if (wholePart > 0)
        {
            result = ConvertIntegerToEnglish(wholePart) + " " + GetEnglishCurrencyName(currency);
        }

        if (decimalPart > 0)
        {
            if (wholePart > 0)
                result += " and ";
            result += ConvertIntegerToEnglish(decimalPart) + " " + GetEnglishSubunitName(currency);
        }
        else
        {
            result += " Only";
        }

        return result;
    }

    private string ConvertIntegerToThai(long number)
    {
        if (number == 0) return "";
        if (number < 0) return "ลบ" + ConvertIntegerToThai(-number);

        var result = "";
        var position = 0;
        var millions = 0L;

        // Handle millions separately
        while (number >= 1000000)
        {
            millions = number / 1000000;
            number = number % 1000000;
        }

        if (millions > 0)
        {
            result = ConvertIntegerToThai(millions) + "ล้าน";
        }

        // Handle remaining 6 digits
        var digits = new List<int>();
        var temp = number;
        while (temp > 0)
        {
            digits.Insert(0, (int)(temp % 10));
            temp /= 10;
        }

        for (int i = 0; i < digits.Count; i++)
        {
            position = digits.Count - i - 1;
            var digit = digits[i];

            if (digit == 0) continue;

            // Thai number rules
            if (position == 1 && digit == 2)
            {
                result += "ยี่";
            }
            else if (position == 1 && digit == 1)
            {
                // Skip "หนึ่ง" for tens position
            }
            else if (position == 0 && digit == 1 && digits.Count > 1)
            {
                result += "เอ็ด";
                continue;
            }
            else
            {
                result += ThaiUnits[digit];
            }

            result += ThaiPositions[position];
        }

        return result;
    }

    private string ConvertIntegerToEnglish(long number)
    {
        if (number == 0) return "Zero";
        if (number < 0) return "Minus " + ConvertIntegerToEnglish(-number);

        var result = "";

        if (number >= 1000000000000) // Trillion
        {
            result += ConvertIntegerToEnglish(number / 1000000000000) + " Trillion ";
            number %= 1000000000000;
        }

        if (number >= 1000000000) // Billion
        {
            result += ConvertIntegerToEnglish(number / 1000000000) + " Billion ";
            number %= 1000000000;
        }

        if (number >= 1000000) // Million
        {
            result += ConvertIntegerToEnglish(number / 1000000) + " Million ";
            number %= 1000000;
        }

        if (number >= 1000) // Thousand
        {
            result += ConvertIntegerToEnglish(number / 1000) + " Thousand ";
            number %= 1000;
        }

        if (number >= 100) // Hundred
        {
            result += EnglishUnits[number / 100] + " Hundred ";
            number %= 100;
        }

        if (number > 0)
        {
            if (number < 20)
            {
                result += EnglishUnits[number];
            }
            else
            {
                result += EnglishTens[number / 10];
                if (number % 10 > 0)
                {
                    result += "-" + EnglishUnits[number % 10];
                }
            }
        }

        return result.Trim();
    }

    private static string GetThaiCurrencyName(string currency)
    {
        return currency.ToUpperInvariant() switch
        {
            "THB" => "บาท",
            "USD" => "ดอลลาร์",
            "EUR" => "ยูโร",
            "GBP" => "ปอนด์",
            "JPY" => "เยน",
            _ => currency
        };
    }

    private static string GetEnglishCurrencyName(string currency)
    {
        return currency.ToUpperInvariant() switch
        {
            "THB" => "Baht",
            "USD" => "Dollar",
            "EUR" => "Euro",
            "GBP" => "Pound",
            "JPY" => "Yen",
            _ => currency
        };
    }

    private static string GetEnglishSubunitName(string currency)
    {
        return currency.ToUpperInvariant() switch
        {
            "THB" => "Satang",
            "USD" => "Cents",
            "EUR" => "Cents",
            "GBP" => "Pence",
            "JPY" => "Sen",
            _ => "Cents"
        };
    }
}
