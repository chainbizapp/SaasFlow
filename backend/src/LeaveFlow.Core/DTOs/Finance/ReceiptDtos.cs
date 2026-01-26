using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.DTOs.Finance;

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
    public List<ReceiptAllocationDto> Allocations { get; set; } = new();
}

public class ReceiptAllocationDto
{
    public int InvoiceId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public decimal AllocatedAmount { get; set; }
    public decimal WhtDeductedAmount { get; set; }
}

public class CreateReceiptRequest
{
    public DateTime ReceiptDate { get; set; }
    public string? ReferenceNo { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public string? Notes { get; set; }
    public List<CreateReceiptAllocationRequest> Allocations { get; set; } = new();
}

public class CreateReceiptAllocationRequest
{
    public int InvoiceId { get; set; }
    public decimal AllocatedAmount { get; set; }
    public decimal WhtDeductedAmount { get; set; }
}
