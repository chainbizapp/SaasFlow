using SaasFlow.Core.Enums;

namespace SaasFlow.Core.DTOs.Finance;

public class DocumentSettingDto
{
    public FinanceDocumentType DocumentType { get; set; }
    public string Prefix { get; set; } = string.Empty;
    public string DateFormat { get; set; } = "yyyy";
    public int RunningLength { get; set; } = 4;
    public string Separator { get; set; } = "-";
}

public class UpdateDocumentSettingsRequest
{
    public List<DocumentSettingDto> Settings { get; set; } = new();
}
