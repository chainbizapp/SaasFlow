using SaasFlow.Core.Entities.Finance;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IPaymentVoucherPdfService
{
    Task<byte[]> GenerateAsync(PaymentVoucher voucher);
}
