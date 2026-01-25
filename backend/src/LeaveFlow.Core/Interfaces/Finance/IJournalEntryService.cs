using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces.Finance;

public interface IJournalEntryService
{
    Task<List<JournalEntryDto>> GetEntriesAsync(DateTime? from = null, DateTime? to = null);
    Task<JournalEntryDto> GetEntryAsync(int id);
    Task<JournalEntryDto> CreateManualEntryAsync(JournalEntryDto dto, int userId);
    Task<JournalEntryDto> CreateSystemEntryAsync(JournalEntryDto dto, int userId); // Auto-generated
    Task PostEntryAsync(int id, int userId);
    Task VoidEntryAsync(int id, int userId); // Reverse
}
