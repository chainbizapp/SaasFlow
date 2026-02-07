namespace SaasFlow.Core.DTOs;

public class CompanyDetailsDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? TaxId { get; set; }
    public string? Address { get; set; }
    public string? ContactName { get; set; }
    public string? Phone { get; set; }
    public string? Description { get; set; }
    public string? LogoUrl { get; set; }
    public string? SignatureUrl { get; set; }
    public string? DefaultInvoiceNotes { get; set; }
    public string? DefaultQuotationTerms { get; set; }
}

public class UpdateCompanyRequest
{
    public string? Name { get; set; }
    public string? TaxId { get; set; }
    public string? Address { get; set; }
    public string? ContactName { get; set; }
    public string? Phone { get; set; }
    public string? Description { get; set; }
    public string? DefaultInvoiceNotes { get; set; }
    public string? DefaultQuotationTerms { get; set; }
}

public class CompanyBrandingDto
{
    public string Name { get; set; } = string.Empty;
    public string? LogoUrl { get; set; }
}

public class UploadLogoResponse
{
    public string LogoUrl { get; set; } = string.Empty;
}

public class UploadSignatureResponse
{
    public string SignatureUrl { get; set; } = string.Empty;
}
