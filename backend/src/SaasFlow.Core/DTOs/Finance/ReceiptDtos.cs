using SaasFlow.Core.Enums;

namespace SaasFlow.Core.DTOs.Finance;

public class ReceiptDto
{
    public int Id { get; set; }
    public string ReceiptNumber { get; set; } = string.Empty;
    public DateTime ReceiptDate { get; set; }
    public string? ReferenceNo { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public string? Notes { get; set; }
    public decimal TotalReceivedAmount { get; set; }
    public DocumentStatus Status { get; set; }
    
    public string? BankName { get; set; }
    public string? BankBranch { get; set; }
    public DateTime? ChequeDate { get; set; }
    
    public ReceiptCompanyDto? Company { get; set; }
    public ReceiptCustomerDto? Customer { get; set; }
    
    public List<ReceiptAllocationDto> Allocations { get; set; } = new();
}

public class ReceiptCompanyDto 
{
    public string Name { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? TaxId { get; set; }
    public string? Phone { get; set; }
    public string? LogoUrl { get; set; }
    public string? SignatureUrl { get; set; }
}

public class ReceiptCustomerDto
{
    public string ContactName { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? TaxId { get; set; }
    public string? ContactPhone { get; set; }
    public string? ContactEmail { get; set; }
}

public class ReceiptAllocationDto
{
    public int InvoiceId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public string? InvoiceReferenceNo { get; set; }
    public string? InvoicePoNumber { get; set; }
    public DateTime? InvoiceDueDate { get; set; }
    public string InvoiceDescription { get; set; } = string.Empty;
    public decimal AllocatedAmount { get; set; }
    public decimal WhtDeductedAmount { get; set; }
    
    // Invoice VAT info for PDF display
    public decimal InvoiceSubtotal { get; set; }
    public decimal InvoiceTotalBeforeVat { get; set; }
    public decimal InvoiceVatAmount { get; set; }
    public decimal InvoiceVatRate { get; set; }
    public decimal InvoiceGrandTotal { get; set; }
}

public class CreateReceiptRequest
{
    public DateTime ReceiptDate { get; set; }
    public string? ReferenceNo { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public string? Notes { get; set; }
    
    public string? BankName { get; set; }
    public string? BankBranch { get; set; }
    public DateTime? ChequeDate { get; set; }
    
    public List<CreateReceiptAllocationRequest> Allocations { get; set; } = new();
}

public class CreateReceiptAllocationRequest
{
    public int InvoiceId { get; set; }
    public decimal AllocatedAmount { get; set; }
    public decimal WhtDeductedAmount { get; set; }
}

public class UpdateReceiptRequest
{
    public DateTime ReceiptDate { get; set; }
    public string? ReferenceNo { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public string? Notes { get; set; }
    
    public string? BankName { get; set; }
    public string? BankBranch { get; set; }
    public DateTime? ChequeDate { get; set; }
}
