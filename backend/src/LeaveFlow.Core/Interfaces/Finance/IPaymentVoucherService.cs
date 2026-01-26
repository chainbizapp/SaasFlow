using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IPaymentVoucherService
{
    Task<PaymentVoucher> CreateAsync(PaymentVoucher voucher);
    Task<PaymentVoucher?> GetByIdAsync(int id);
    Task<IEnumerable<PaymentVoucher>> GetListAsync(DocumentStatus? status = null, int? vendorId = null);
    Task<PaymentVoucher> UpdateAsync(PaymentVoucher voucher);
    Task UpdateStatusAsync(int id, DocumentStatus status, int userId);
    Task DeleteAsync(int id); // Soft delete or Void
}
