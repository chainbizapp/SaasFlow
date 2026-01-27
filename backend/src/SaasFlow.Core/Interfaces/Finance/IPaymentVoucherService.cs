using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Interfaces.Finance;

public interface IPaymentVoucherService
{
    Task<PaymentVoucher> CreateAsync(PaymentVoucher voucher);
    Task<PaymentVoucher?> GetByIdAsync(int id);
    Task<IEnumerable<PaymentVoucher>> GetListAsync(DocumentStatus? status = null, int? vendorId = null);
    Task<PaymentVoucher> UpdateAsync(PaymentVoucher voucher);
    Task UpdateStatusAsync(int id, DocumentStatus status, int userId);
    Task DeleteAsync(int id); // Soft delete or Void
}
