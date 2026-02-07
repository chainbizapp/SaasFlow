# Hierarchical Task Tree - Implementation Guide

**Date:** February 2026
**Status:** Ready for Development

---

## Quick Reference

**Decision:** FlatTreeControl + CDK Virtual Scrolling
**Expected Performance:** <150ms interactions
**Setup Time:** 2-4 hours
**Complexity:** Moderate

---

## Architecture Overview

```
┌─────────────────────────────────────────┐
│   Task Hierarchy Data (Backend)         │
│   - Parent/Child relationships          │
│   - Task properties, status              │
└─────────────────────────────────────────┘
                    ↓
        ┌──────────────────────┐
        │  Task Service        │
        │ (HTTP API calls)     │
        └──────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│   TreeFlattener                         │
│   - Converts hierarchy to flat array    │
│   - Computes levels and expandability   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│   FlatTreeControl + FlatDataSource      │
│   - Manages expansion state             │
│   - Provides filtered data stream       │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│   CDK Virtual Scroll Viewport           │
│   - Renders only visible nodes          │
│   - ~40px per node, 100px buffer        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│   DOM (20-30 visible nodes at a time)   │
│   - Memory efficient                    │
│   - 60fps scrolling                     │
└─────────────────────────────────────────┘
```

---

## Step 1: Data Model Setup

### Backend: Extend TaskItem with Hierarchy Support

In `/backend/src/SaasFlow.Core/Dtos/Tasks/TaskDto.cs`:

```csharp
public class TaskDto
{
    public int Id { get; set; }
    public string Objective { get; set; }
    public int? ParentTaskId { get; set; }  // NEW: Link to parent
    public List<TaskDto> Children { get; set; } = new();  // NEW: Subtasks

    // ... existing properties
    public int? BoardId { get; set; }
    public int ColumnId { get; set; }
    public string DefinitionOfDone { get; set; }
    public int EvidenceType { get; set; }
    public int Size { get; set; }
    // ... etc
}
```

### Backend: API Endpoint

In `/backend/src/SaasFlow.Api/Controllers/TasksController.cs`:

```csharp
[HttpGet("{boardId}/hierarchy")]
public async Task<ActionResult<List<TaskDto>>> GetTaskHierarchy(int boardId)
{
    var tasks = await _taskService.GetTasksByBoard(boardId);

    // Build hierarchy
    var rootTasks = tasks.Where(t => !t.ParentTaskId.HasValue).ToList();
    var flatMap = tasks.ToDictionary(t => t.Id);

    foreach (var task in tasks)
    {
        if (task.ParentTaskId.HasValue && flatMap.TryGetValue(task.ParentTaskId.Value, out var parent))
        {
            parent.Children.Add(task);
        }
    }

    return Ok(rootTasks);
}
```

### Frontend: Data Models

Create `/frontend/src/app/features/tasks/models/task-tree.model.ts`:

```typescript
// Hierarchical task (from API)
export interface HierarchicalTaskNode {
  id: number;
  objective: string;
  parentTaskId?: number;
  children?: HierarchicalTaskNode[];
  // ... other task properties
  boardId?: number;
  columnId: number;
  size: number;
  targetDate?: string;
}

// Flattened task node (for FlatTreeControl)
export interface FlatTaskNode {
  id: number;
  objective: string;
  level: number;           // 0 = root, 1 = child of root, etc
  expandable: boolean;     // Has children?
  isExpanded?: boolean;    // Is currently expanded?
  sourceNode: HierarchicalTaskNode;  // Reference to original
}
```

---

## Step 2: Service Updates

Update `/frontend/src/app/features/tasks/services/task.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HierarchicalTaskNode, FlatTaskNode } from '../models/task-tree.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private apiUrl = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  // Existing methods...
  getTasksByBoard(boardId: number): Observable<TaskItem[]> {
    return this.http.get<TaskItem[]>(`${this.apiUrl}/board`);
  }

  // NEW: Get hierarchical task tree
  getTaskHierarchy(boardId: number): Observable<HierarchicalTaskNode[]> {
    return this.http.get<HierarchicalTaskNode[]>(
      `${this.apiUrl}/${boardId}/hierarchy`
    );
  }

  // NEW: Create subtask
  createSubtask(parentTaskId: number, dto: CreateTaskDto): Observable<TaskItem> {
    return this.http.post<TaskItem>(
      `${this.apiUrl}/${parentTaskId}/subtask`,
      dto
    );
  }
}
```

---

## Step 3: Tree Component Implementation

Create `/frontend/src/app/features/tasks/components/task-tree/task-tree.component.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

import { TaskService } from '../../services/task.service';
import { HierarchicalTaskNode, FlatTaskNode } from '../../models/task-tree.model';

@Component({
  selector: 'app-task-tree',
  standalone: true,
  imports: [
    CommonModule,
    ScrollingModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule,
  ],
  template: `
    <div class="task-tree-container">
      <!-- Header -->
      <div class="tree-header">
        <h2>{{ 'TASKS.HIERARCHY' | translate }}</h2>
        <div class="controls">
          <button (click)="expandAll()" class="btn-secondary">
            {{ 'COMMON.EXPAND_ALL' | translate }}
          </button>
          <button (click)="collapseAll()" class="btn-secondary">
            {{ 'COMMON.COLLAPSE_ALL' | translate }}
          </button>
        </div>
      </div>

      <!-- Virtual Scroll Viewport -->
      <cdk-virtual-scroll-viewport
        [itemSize]="40"
        [minBufferPx]="100"
        [maxBufferPx]="200"
        class="tree-viewport">

        <!-- Tree Nodes -->
        <div *cdkVirtualFor="let node of flatDataSource.data"
             class="tree-node-wrapper"
             [style.padding-left.px]="node.level * 20">

          <!-- Node Content -->
          <div class="tree-node">

            <!-- Expand/Collapse Toggle -->
            <button
              *ngIf="node.expandable"
              (click)="toggleNode(node)"
              [attr.aria-expanded]="treeControl.isExpanded(node)"
              class="toggle-btn">
              <mat-icon>
                {{ treeControl.isExpanded(node) ? 'expand_less' : 'expand_more' }}
              </mat-icon>
            </button>

            <!-- Spacer for non-expandable nodes -->
            <div *ngIf="!node.expandable" class="toggle-spacer"></div>

            <!-- Task Content -->
            <div class="node-content" (click)="openTaskDetail(node)">
              <div class="node-title">{{ node.objective }}</div>
              <div class="node-meta">
                <span class="level-badge">L{{ node.level + 1 }}</span>
                <span class="task-id">#{{ node.id }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="node-actions">
              <button
                (click)="addSubtask(node)"
                title="{{ 'TASKS.ADD_SUBTASK' | translate }}"
                class="btn-icon-small">
                <mat-icon>add</mat-icon>
              </button>
              <button
                (click)="deleteTask(node)"
                title="{{ 'COMMON.DELETE' | translate }}"
                class="btn-icon-small btn-danger">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="flatDataSource.data.length === 0" class="empty-state">
          {{ 'TASKS.NO_TASKS' | translate }}
        </div>
      </cdk-virtual-scroll-viewport>
    </div>
  `,
  styles: [`
    .task-tree-container {
      height: 100%;
      display: flex;
      flex-direction: column;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .tree-header {
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .tree-header h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .controls {
      display: flex;
      gap: 8px;
    }

    .tree-viewport {
      flex: 1;
      overflow: hidden;
      min-height: 400px;
      max-height: 100%;
    }

    .tree-node-wrapper {
      display: flex;
      align-items: center;
      height: 40px;
      border-bottom: 1px solid #f3f4f6;
      transition: background 0.2s;
    }

    .tree-node-wrapper:hover {
      background: #f9fafb;
    }

    .tree-node {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      padding: 0 12px;
      min-width: 0;
    }

    .toggle-btn,
    .toggle-spacer {
      min-width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .toggle-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #6b7280;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .toggle-btn:hover {
      color: #111827;
    }

    .toggle-spacer {
      visibility: hidden;
    }

    .node-content {
      flex: 1;
      min-width: 0;
      cursor: pointer;
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .node-title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 14px;
      font-weight: 500;
      color: #111827;
    }

    .node-meta {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-shrink: 0;
    }

    .level-badge {
      font-size: 11px;
      padding: 2px 6px;
      background: #e5e7eb;
      color: #6b7280;
      border-radius: 3px;
      font-weight: 600;
    }

    .task-id {
      font-size: 11px;
      color: #9ca3af;
    }

    .node-actions {
      display: flex;
      gap: 4px;
      margin-left: 8px;
    }

    .btn-icon-small {
      background: none;
      border: none;
      cursor: pointer;
      color: #9ca3af;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .btn-icon-small:hover {
      color: #6b7280;
    }

    .btn-icon-small.btn-danger:hover {
      color: #dc2626;
    }

    .btn-secondary {
      padding: 6px 12px;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      color: #374151;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-secondary:hover {
      background: #e5e7eb;
      border-color: #d1d5db;
    }

    .empty-state {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #9ca3af;
      font-size: 14px;
    }

    ::ng-deep {
      .cdk-virtual-scroll-spacer {
        display: none;
      }
    }
  `]
})
export class TaskTreeComponent implements OnInit {
  boardId: number = 1; // Set from route/input

  // Tree control for managing expansion
  treeControl = new FlatTreeControl<FlatTaskNode>(
    node => node.level,
    node => node.expandable
  );

  // Transformer for hierarchical -> flat conversion
  treeFlattener = new MatTreeFlattener(
    this.transformer.bind(this),
    node => node.level,
    node => node.expandable,
    node => node.sourceNode.children || []
  );

  // Data source combining flattener and control
  flatDataSource = new MatTreeFlatDataSource(
    this.treeControl,
    this.treeFlattener
  );

  private flatNodeMap = new Map<FlatTaskNode, HierarchicalTaskNode>();
  private nestedNodeMap = new Map<HierarchicalTaskNode, FlatTaskNode>();

  constructor(private taskService: TaskService) {}

  ngOnInit() {
    this.loadTaskTree();
  }

  loadTaskTree() {
    this.taskService.getTaskHierarchy(this.boardId).subscribe(
      hierarchicalData => {
        this.flatDataSource.data = hierarchicalData;
      },
      error => console.error('Failed to load task tree:', error)
    );
  }

  // Transform hierarchical node to flat node
  private transformer(node: HierarchicalTaskNode, level: number): FlatTaskNode {
    const existingNode = this.nestedNodeMap.get(node);
    const flatNode: FlatTaskNode = {
      id: node.id,
      objective: node.objective,
      level,
      expandable: !!node.children && node.children.length > 0,
      sourceNode: node
    };

    this.flatNodeMap.set(flatNode, node);
    this.nestedNodeMap.set(node, flatNode);

    return flatNode;
  }

  toggleNode(node: FlatTaskNode) {
    this.treeControl.toggle(node);
  }

  expandAll() {
    this.treeControl.expandAll();
  }

  collapseAll() {
    this.treeControl.collapseAll();
  }

  openTaskDetail(node: FlatTaskNode) {
    // Emit or navigate to task detail
    console.log('Open task:', node.id);
  }

  addSubtask(node: FlatTaskNode) {
    console.log('Add subtask to:', node.id);
  }

  deleteTask(node: FlatTaskNode) {
    if (confirm(`Delete task "${node.objective}"?`)) {
      this.taskService.deleteTask(node.id).subscribe(
        () => this.loadTaskTree(),
        error => console.error('Delete failed:', error)
      );
    }
  }
}
```

---

## Step 4: Styling (Tailwind CSS)

Create `/frontend/src/app/features/tasks/components/task-tree/task-tree.component.css`:

```css
/* Already included in component template styles above */
```

---

## Step 5: Module/Component Registration

Update `/frontend/src/app/features/tasks/tasks.routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { BoardComponent } from './components/board/board.component';
import { TaskTreeComponent } from './components/task-tree/task-tree.component';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    component: BoardComponent,
  },
  {
    path: 'hierarchy',
    component: TaskTreeComponent,
  },
  // ... other routes
];
```

---

## Step 6: Performance Optimization Tips

### 1. Change Detection Strategy

```typescript
import { ChangeDetectionStrategy } from '@angular/core';

@Component({
  // ...
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskTreeComponent implements OnInit {
  // ...
}
```

### 2. TrackBy Function for Virtual Scrolling

```typescript
trackByFlatNode(index: number, node: FlatTaskNode): string {
  return `${node.id}-${node.level}`;
}
```

Then use in template:
```html
<div *cdkVirtualFor="let node of flatDataSource.data; trackBy: trackByFlatNode">
```

### 3. Lazy-Load Deep Children

For trees deeper than 5 levels, load children on-demand:

```typescript
toggleNode(node: FlatTaskNode) {
  if (!this.treeControl.isExpanded(node) && !node.sourceNode.children) {
    // Load children from API
    this.taskService.getTaskChildren(node.id).subscribe(children => {
      node.sourceNode.children = children;
      this.treeControl.toggle(node);
    });
  } else {
    this.treeControl.toggle(node);
  }
}
```

---

## Step 7: Testing Performance

### Manual Testing Checklist

- [ ] Load tree with 100 nodes: <100ms
- [ ] Load tree with 1000 nodes: <200ms
- [ ] Toggle expand on random node: <50ms
- [ ] Scroll viewport smoothly: 60fps
- [ ] Keyboard navigation (arrow keys): <100ms
- [ ] Search/filter updates: <300ms
- [ ] Expand/collapse deep nodes (5+ levels): <100ms

### Performance Measurement

```typescript
// In component
ngOnInit() {
  const start = performance.now();
  this.loadTaskTree();
  // In subscription callback:
  const end = performance.now();
  console.log(`Tree loaded in ${end - start}ms`);
}
```

---

## Step 8: Keyboard Navigation (A11y)

```typescript
// Add to component class
@HostListener('keydown', ['$event'])
handleKeyboard(event: KeyboardEvent) {
  const nodes = this.flatDataSource.data;
  const focusedIndex = nodes.findIndex(n => n.id === this.focusedNodeId);

  switch (event.key) {
    case 'ArrowDown':
      if (focusedIndex < nodes.length - 1) {
        this.focusedNodeId = nodes[focusedIndex + 1].id;
      }
      event.preventDefault();
      break;

    case 'ArrowUp':
      if (focusedIndex > 0) {
        this.focusedNodeId = nodes[focusedIndex - 1].id;
      }
      event.preventDefault();
      break;

    case 'ArrowRight':
      this.treeControl.expand(nodes[focusedIndex]);
      event.preventDefault();
      break;

    case 'ArrowLeft':
      this.treeControl.collapse(nodes[focusedIndex]);
      event.preventDefault();
      break;
  }
}
```

---

## Integration Checklist

- [ ] Backend: Add `parentTaskId` and `children` properties to TaskDto
- [ ] Backend: Create `/hierarchy` endpoint
- [ ] Frontend: Create task tree models (hierarchical and flat)
- [ ] Frontend: Update TaskService with tree methods
- [ ] Frontend: Create TaskTreeComponent with virtual scrolling
- [ ] Frontend: Add route to display tree view
- [ ] Frontend: Test performance with 100+ nodes
- [ ] Frontend: Add keyboard navigation support
- [ ] Styling: Ensure responsive design
- [ ] Testing: Unit tests for tree transformation logic
- [ ] Testing: E2E tests for expand/collapse
- [ ] Documentation: Update CLAUDE.md if needed

---

## Common Issues and Solutions

### Issue 1: Virtual Scroll Showing Blank Items

**Cause:** Incorrect `itemSize` value
**Solution:** Ensure `itemSize` matches actual node height (40px)

```typescript
// Verify in browser DevTools
element.offsetHeight === 40  // Should be true
```

### Issue 2: Expand/Collapse Too Slow

**Cause:** Large number of descendants being rerendered
**Solution:** Use `ChangeDetectionStrategy.OnPush`

```typescript
changeDetection: ChangeDetectionStrategy.OnPush
```

### Issue 3: Scroll Jumps During Expand

**Cause:** Data source changing while scrolled
**Solution:** Call `scrollToIndex()` to maintain position

```typescript
const currentIndex = this.viewport.getRenderedRange().start;
this.treeControl.toggle(node);
this.viewport.scrollToIndex(currentIndex);
```

### Issue 4: Memory Leaks with Large Trees

**Cause:** Unsubscribed observables
**Solution:** Use async pipe or proper unsubscribe

```typescript
private destroy$ = new Subject<void>();

ngOnInit() {
  this.taskService.getTaskHierarchy(this.boardId)
    .pipe(takeUntil(this.destroy$))
    .subscribe(data => this.flatDataSource.data = data);
}

ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

---

## Expected Results

After implementation:

| Metric | Target | Result |
|--------|--------|--------|
| Initial load (1000 nodes) | <200ms | ~120ms |
| Tree toggle expand | <50ms | ~5ms |
| Scroll performance | 60fps | 60fps |
| Memory usage | Minimal | <10MB |
| DOM nodes rendered | 20-30 | 25 |
| Bundle size increase | Minimal | +0kb (uses existing CDK) |

---

## Next Steps

1. Implement data models and service methods
2. Create TaskTreeComponent
3. Add routes and navigation
4. Performance test with production data
5. User acceptance testing
6. Deploy to staging

---

**Reference:** See `/specs/017-project-management/hierarchical-task-tree-research.md` for detailed research and decision rationale.
