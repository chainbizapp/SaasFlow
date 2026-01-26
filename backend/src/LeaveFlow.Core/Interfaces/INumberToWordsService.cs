namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service for converting numbers to words (Thai and English)
/// Used for displaying amounts in words on quotations
/// </summary>
public interface INumberToWordsService
{
    /// <summary>
    /// Convert a decimal amount to Thai words
    /// </summary>
    /// <param name="amount">The amount to convert</param>
    /// <param name="currency">Currency code (default: THB)</param>
    /// <returns>Thai text representation (e.g., "หนึ่งแสนบาทถ้วน")</returns>
    string ConvertToThai(decimal amount, string currency = "THB");
    
    /// <summary>
    /// Convert a decimal amount to English words
    /// </summary>
    /// <param name="amount">The amount to convert</param>
    /// <param name="currency">Currency code (default: THB)</param>
    /// <returns>English text representation (e.g., "One Hundred Thousand Baht Only")</returns>
    string ConvertToEnglish(decimal amount, string currency = "THB");
}
