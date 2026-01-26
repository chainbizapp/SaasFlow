using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/journal-entries")]
public class JournalEntriesController : ControllerBase
{
    private readonly IJournalEntryService _journalEntryService;
    private readonly ICurrentUserService _currentUserService;

    public JournalEntriesController(IJournalEntryService journalEntryService, ICurrentUserService currentUserService)
    {
        _journalEntryService = journalEntryService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<List<JournalEntryDto>>> GetEntries([FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var entries = await _journalEntryService.GetEntriesAsync(from, to);
        return Ok(entries);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<JournalEntryDto>> GetEntry(int id)
    {
        var entry = await _journalEntryService.GetEntryAsync(id);
        return Ok(entry);
    }

    [HttpPost]
    public async Task<ActionResult<JournalEntryDto>> CreateEntry(JournalEntryDto dto)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");

        var entry = await _journalEntryService.CreateManualEntryAsync(dto, userId);
        return CreatedAtAction(nameof(GetEntry), new { id = entry.Id }, entry);
    }

    [HttpPost("{id}/post")]
    public async Task<IActionResult> PostEntry(int id)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        await _journalEntryService.PostEntryAsync(id, userId);
        return NoContent();
    }

    [HttpPost("{id}/void")]
    public async Task<IActionResult> VoidEntry(int id)
    {
        var userId = int.Parse(_currentUserService.UserId ?? "0");
        await _journalEntryService.VoidEntryAsync(id, userId);
        return NoContent();
    }
}
