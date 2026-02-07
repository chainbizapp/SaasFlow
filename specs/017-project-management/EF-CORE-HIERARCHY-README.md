# EF Core 10 Hierarchical Task Structure - Complete Research & Implementation Guide

**Document Version**: 1.0
**Date**: 2026-02-06
**Author**: Claude Code Research
**Context**: SaasFlow Project Management Module (Feature 017)

---

## Overview

This package contains comprehensive research, design decisions, and implementation guidance for building self-referencing hierarchical task structures in EF Core 10 for the ProjectTask entity.

**Key Deliverables**:
- Recommended design pattern with full rationale
- Complete Fluent API configuration
- Service layer implementation example
- Query patterns for common scenarios
- Performance characteristics and benchmarks
- Anti-patterns and pitfalls to avoid

---

## Document Structure & How to Use

### For Quick Decisions (5-10 minutes)

**Start here:**
1. **`HIERARCHY-DECISION.md`** - One-page executive summary
   - Recommended pattern: Materialized Path + Hybrid Loading
   - Why chosen vs. alternatives
   - Critical implementation points
   - Checklist for implementation

2. **`HIERARCHY-QUICK-REF.md`** - Quick reference cheat sheet
   - Copy-paste Fluent API configuration
   - Common query patterns with performance notes
   - Key validations checklist
   - Anti-patterns to avoid

**Result**: You'll have enough to start coding immediately.

---

### For Deep Understanding (30-45 minutes)

**Read in sequence:**
1. **`ef-core-hierarchy-research.md`** - Complete technical research (22KB)
   - Part 1: Context & existing SaasFlow patterns (Department, Account)
   - Part 2: Design patterns & trade-offs (3 main approaches)
   - Part 3: Recommended configuration (entity + Fluent API)
   - Part 4: Query strategies (4 approaches with SQL examples)
   - Part 5: Common pitfalls & solutions (5 scenarios)
   - Part 6: Performance benchmarks
   - Part 7: Implementation roadmap
   - Part 8: Complete ProjectTaskService code
   - Part 9: Decision matrix & conclusion

**Result**: You'll understand why this pattern was chosen and how to maintain it.

---

### For Hands-On Implementation (1-2 hours)

**Use in this order:**
1. Start with `HIERARCHY-DECISION.md` to understand the decision
2. Copy the Fluent API config from `HIERARCHY-QUICK-REF.md`
3. Reference the complete ProjectTaskService in `ef-core-hierarchy-research.md` (Part 8)
4. Refer to performance characteristics for optimization decisions
5. Check anti-patterns section before writing custom queries

---

## The Decision in 30 Seconds

### Recommended Approach: Materialized Path Pattern

```csharp
public class ProjectTask
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int? ParentTaskId { get; set; }
    public string Path { get; set; } = "/";      // "/1/5/12/"
    public int Level { get; set; } = 0;          // 0=root, 1=child, 2=grandchild
    public decimal Progress { get; set; } = 0m;  // Parent = AVG(children)

    public ProjectTask? ParentTask { get; set; }
    public ICollection<ProjectTask> ChildTasks { get; set; } = new();
}

// Get entire subtree in 1 query (no N+1):
var subtree = await context.ProjectTasks
    .Where(t => t.ProjectId == projectId && t.Path.StartsWith("/1/5/12/"))
    .ToListAsync();
```

**Why**:
- Single query for subtree operations (10-50x faster than recursion)
- Supports 3+ level hierarchies easily
- Type-safe LINQ queries
- Proven in SaasFlow (Department, Account entities)
- Efficient progress aggregation

---

## Key Points by Document

### `HIERARCHY-DECISION.md` (Quick Summary)
- ✓ Copy-paste Fluent API configuration
- ✓ Visual example of entity structure
- ✓ Query patterns with performance notes
- ✓ Critical implementation points (path maintenance, circular refs, depth limit)
- ✓ Performance characteristics table

**Read Time**: 5-7 minutes
**Use Case**: Getting oriented; sharing with team

---

### `HIERARCHY-QUICK-REF.md` (Developer Cheat Sheet)
- ✓ Entity model at a glance
- ✓ Example data structure (visual hierarchy)
- ✓ Fluent API setup (copy-paste ready)
- ✓ Common queries with SQL equivalents
- ✓ Key validations checklist
- ✓ Anti-patterns (what NOT to do)
- ✓ Glossary
- ✓ FAQ

**Read Time**: 5-10 minutes (reference while coding)
**Use Case**: Implementation phase; testing queries

---

### `ef-core-hierarchy-research.md` (Complete Technical Reference)
- ✓ Part 1: Existing SaasFlow patterns (Department, Account)
- ✓ Part 2: 3 design patterns evaluated (Simple, Materialized Path, CTE)
- ✓ Part 3: Recommended Fluent API configuration
- ✓ Part 4: 4 query strategies with code + SQL examples
- ✓ Part 5: 5 common pitfalls with solutions
- ✓ Part 6: Performance benchmarks
- ✓ Part 7: Implementation roadmap
- ✓ Part 8: Complete ProjectTaskService implementation
- ✓ Part 9: Decision matrix

**Read Time**: 30-40 minutes
**Use Case**: Understanding rationale; implementing service layer; optimizing performance

---

## Implementation Roadmap

### Phase 1: Core Model & Configuration (2-3 hours)
- [ ] Create `/backend/src/SaasFlow.Core/Entities/Sales/ProjectTask.cs`
- [ ] Add Fluent API configuration to `AppDbContext.OnModelCreating()`
- [ ] Create EF Core migration with Path+Level indexes
- [ ] Test migration on dev database

**References**:
- Entity definition: `ef-core-hierarchy-research.md`, Part 3
- Fluent API: `HIERARCHY-QUICK-REF.md`, Fluent API Setup section
- Config details: `ef-core-hierarchy-research.md`, Part 3

---

### Phase 2: Service Layer (2-4 hours)
- [ ] Implement `IProjectTaskService` interface
- [ ] Implement `ProjectTaskService` with:
  - [ ] CreateAsync (with path calculation)
  - [ ] GetByIdAsync
  - [ ] GetProjectTasksAsync
  - [ ] GetTaskSubtreeAsync
  - [ ] UpdateAsync (with progress aggregation)
  - [ ] MoveAsync (with circular reference check)
  - [ ] DeleteAsync (with validation)
  - [ ] UpdateAggregateProgressAsync (recursive)
  - [ ] Private helper: UpdatePathAndLevelAsync

**References**:
- Full implementation: `ef-core-hierarchy-research.md`, Part 8
- Query patterns: `ef-core-hierarchy-research.md`, Part 4
- Validations: `HIERARCHY-QUICK-REF.md`, Key Validations section

---

### Phase 3: API Layer (1-2 hours)
- [ ] Create DTOs: ProjectTaskDto, ProjectTaskHierarchyDto, CreateProjectTaskDto
- [ ] Implement ProjectTasksController with:
  - [ ] GET /api/projects/{projectId}/tasks (list)
  - [ ] GET /api/projects/{projectId}/tasks/{id} (detail + children)
  - [ ] POST /api/projects/{projectId}/tasks (create)
  - [ ] PUT /api/projects/{projectId}/tasks/{id} (update)
  - [ ] PUT /api/projects/{projectId}/tasks/{id}/move (move to new parent)
  - [ ] DELETE /api/projects/{projectId}/tasks/{id}

**Note**: API contract likely defined in spec.md

---

### Phase 4: Frontend & Performance (3-5 hours)
- [ ] Implement tree view component with expand/collapse
- [ ] Implement virtual scrolling for 100+ tasks
- [ ] Implement lazy loading on node expand
- [ ] Implement progress aggregation UI
- [ ] Performance testing: load 500 tasks, measure response time

**Performance Target**: < 2 seconds for 100+ tasks per SC-003

---

## Critical Success Factors

### 1. Path Maintenance
Every create/move/delete operation must update the Path field correctly:
```csharp
// Correct: Path = parent.Path + id + "/"
// If parent.Path = "/1/5/", and new task.Id = 12
// Then task.Path should be "/1/5/12/"
```
**Mistake**: Forgetting to update Path breaks all Path.StartsWith() queries.

---

### 2. Circular Reference Prevention
Always validate before parent assignment:
```csharp
// BEFORE: if (newParent.Path.StartsWith(task.Path))
//   throw new InvalidOperationException("Circular reference");
// This prevents creating cycles like: 1 -> 2 -> 3 -> 1
```
**Mistake**: Skipping this check allows invalid hierarchies.

---

### 3. Depth Limit Enforcement
Spec requires max 3 levels (Level <= 2):
```csharp
if (parentTask.Level >= 2)
    throw new InvalidOperationException("Max depth exceeded");
```
**Mistake**: Allowing unlimited depth violates spec requirements.

---

### 4. OnDelete(Restrict) Understanding
Cannot delete parent tasks with children:
```csharp
// Instead of OnDelete(Cascade), use Restrict
// This forces manual handling of child tasks
```
**Consequence**: Must move/delete children before parent. This is intentional.

---

### 5. Progress Aggregation Accuracy
Parent progress must always = AVG(children), never manual:
```csharp
// Validate: if task.ChildTasks.Any(), reject manual progress
// Progress is auto-calculated from children
```
**Mistake**: Allowing manual parent progress breaks spec requirement (FR-009).

---

## Performance Optimization Checklist

- [ ] Always filter by ProjectId in queries (required for multi-tenancy; enables index use)
- [ ] Use Path.StartsWith() for subtree queries (executes as LIKE in SQL, uses index)
- [ ] Use Level for depth filtering (indexed, instant)
- [ ] Lazy-load children only on demand (not in list view by default)
- [ ] Use AsNoTracking() for read-only queries (slightly faster)
- [ ] Batch progress updates in transactions (consistency + performance)
- [ ] Profile queries with `context.Database.Log` during development
- [ ] Monitor: subtree query time should be < 50ms for 500-node trees

---

## Testing Strategy

### Unit Tests (Service Layer)
- [ ] CreateAsync: path calculation, depth validation
- [ ] MoveAsync: circular reference detection, path updates
- [ ] DeleteAsync: child validation
- [ ] UpdateAggregateProgressAsync: progress calculation correctness
- [ ] GetTaskSubtreeAsync: correct subtree selection

### Integration Tests (Database)
- [ ] Create hierarchy: 1 root → 2 children → 3 grandchildren
- [ ] Verify paths: check Path values are correct
- [ ] Query subtree: load entire tree in single query
- [ ] Move task: update all descendant paths
- [ ] Progress aggregation: parent = AVG(children)
- [ ] Circular reference: prevent cycles
- [ ] Depth limit: reject 4+ level nesting

### Performance Tests
- [ ] Load 100 tasks: < 500ms
- [ ] Load 500 tasks: < 2s
- [ ] Move task with 100 descendants: < 100ms
- [ ] Update progress (full tree): < 100ms

---

## Common Questions

**Q: Why not use recursive CTEs?**
A: Materialized path is 10-50x faster for read operations; type-safe LINQ vs. raw SQL; proven in SaasFlow.

**Q: Can I change the max depth from 3 to 5?**
A: Yes. Change `if (parent.Level >= 2)` to `if (parent.Level >= 4)` in validation. But spec requires 3.

**Q: What if I need to move a task across projects?**
A: Current design doesn't support it (ParentTaskId FK enforces same project). Would require separate implementation.

**Q: How do I handle 1000+ tasks?**
A: Use virtual scrolling on frontend; lazy-load children on expand; individual subtree loads are fast.

**Q: Should I pre-calculate progress or compute on demand?**
A: Pre-calculate (denormalize) as recommended. Allows instant UI updates. Alternative is compute-on-demand (slower but simpler).

---

## Related SaasFlow Patterns

This pattern leverages existing SaasFlow implementations:

1. **Department (HR Module)**
   - Uses materialized path for hierarchy
   - Implements circular reference prevention
   - Service: `DepartmentService.cs`
   - Entity: `HREntities.cs`
   - Study this for pattern reference

2. **Account (Finance Module)**
   - Simpler parent-child without path
   - Good for simple hierarchies (not recommended here)
   - Entity: `Finance/Account.cs`

3. **Multi-Tenancy (CompanyId filters)**
   - AppDbContext already implements query filters
   - ProjectTask will follow same pattern
   - Uses `CompanyId == 0 || t.Project.CompanyId == CurrentCompanyId`

---

## Document Cross-References

### If implementing creation logic:
→ See `ef-core-hierarchy-research.md` Part 3: Entity Definition
→ See `HIERARCHY-QUICK-REF.md`: Validations Checklist

### If writing queries:
→ See `ef-core-hierarchy-research.md` Part 4: Query Strategies
→ See `HIERARCHY-QUICK-REF.md`: Common Queries Cheat Sheet

### If optimizing performance:
→ See `ef-core-hierarchy-research.md` Part 6: Performance Benchmarks
→ See `HIERARCHY-QUICK-REF.md`: Performance Checklist

### If debugging issues:
→ See `ef-core-hierarchy-research.md` Part 5: Common Pitfalls & Solutions
→ See `HIERARCHY-QUICK-REF.md`: Anti-Patterns

---

## Files in This Package

```
specs/017-project-management/
├─ README.md (this file)
│
├─ HIERARCHY-DECISION.md (5 min read)
│  └─ Executive summary, why chosen, critical points
│
├─ HIERARCHY-QUICK-REF.md (5-10 min reference)
│  └─ Cheat sheet, copy-paste config, common queries
│
├─ ef-core-hierarchy-research.md (30-40 min read)
│  └─ Complete technical research, patterns, code examples
│
├─ spec.md (existing)
│  └─ Feature specification with user stories
│
└─ plan.md (existing)
   └─ Implementation plan
```

---

## Getting Started Checklist

**For Team Lead/Architect:**
- [ ] Read: `HIERARCHY-DECISION.md` (5 min)
- [ ] Skim: `ef-core-hierarchy-research.md` Part 1-3 (15 min)
- [ ] Review: Decision matrix in Part 9 (5 min)
- [ ] Approve implementation roadmap (5 min)
- [ ] Time estimate: 8-12 hours development + 2-4 hours testing

**For Backend Developer (Entity & Service):**
- [ ] Read: `HIERARCHY-DECISION.md` (5 min)
- [ ] Reference: `HIERARCHY-QUICK-REF.md` (bookmark this)
- [ ] Read: `ef-core-hierarchy-research.md` Part 3 & 8 (20 min)
- [ ] Start coding: Create entity, add config, implement service
- [ ] Reference: Common Queries cheat sheet while implementing

**For Backend Developer (API & Tests):**
- [ ] Read: `HIERARCHY-DECISION.md` (5 min)
- [ ] Reference: `ef-core-hierarchy-research.md` Part 4: Query Strategies
- [ ] Implement: API endpoints (POST, PUT, DELETE, GET /subtree)
- [ ] Test: Use integration test examples from Part 8

**For Frontend Developer:**
- [ ] Read: `HIERARCHY-DECISION.md` (5 min)
- [ ] Reference: `HIERARCHY-QUICK-REF.md` Example Data Structure
- [ ] Study: UI tree expand/collapse requirements in spec.md
- [ ] Design: Tree component with virtual scrolling for 100+ tasks

---

## Questions or Issues?

If patterns don't fit your use case:
1. Check `ef-core-hierarchy-research.md` Part 5: Common Pitfalls
2. Review alternatives in Part 2: Design Patterns & Trade-Offs
3. Verify requirements against spec.md: Feature Requirements

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-06 | Initial research & design decision |

---

## Next Steps

1. **Approval**: Review `HIERARCHY-DECISION.md` with team
2. **Planning**: Estimate effort using roadmap in this document
3. **Implementation**: Start with Phase 1 (Entity & Config)
4. **Testing**: Follow testing strategy section
5. **Optimization**: Use performance benchmarks for tuning

---

**Ready to implement?** Start with `HIERARCHY-DECISION.md`, then reference `HIERARCHY-QUICK-REF.md` while coding.

Good luck!
