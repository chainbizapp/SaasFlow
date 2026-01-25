using LeaveFlow.Core.Entities.Finance;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IPaymentVoucherPdfService
{
    Task<byte[]> GenerateAsync(PaymentVoucher voucher);
}
