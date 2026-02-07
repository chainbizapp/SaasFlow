# Inline Editing Patterns for Angular Tree Views
## Research Report & Implementation Guidance

**Date:** February 2026
**Context:** SaasFlow Task Management & Hierarchical Data Editing
**Target Stack:** Angular 21 + RxJS + Angular Reactive Forms + TypeScript

---

## Executive Summary

Inline editing in tree views requires careful state management to prevent UI instability, particularly maintaining expand/collapse state during edits. This report recommends **Component-Level Scoped State with Reactive Forms** as the optimal pattern, with service-layer rollback for data consistency.

### Key Challenge
Tree views are vulnerable to re-renders during edits that can:
- Collapse expanded nodes unexpectedly
- Reset scroll position
- Lose focus/cursor position
- Cause flickering during optimistic updates

---

## Decision: Recommended Pattern

### **Local Component State + Scoped Reactive Forms + Optimistic Updates**

This is a **hybrid approach** combining best practices from industry standards:

```
┌─────────────────────────────────────────────────────┐
│          Component (View Logic Layer)                │
│  ┌──────────────────────────────────────────────────┤
│  │ • Track: expandedNodes$ (BehaviorSubject)       │
│  │ • Track: editingCellKey$ (BehaviorSubject)      │
│  │ • Track: editFormGroup (reactive form per row)  │
│  │ • Don't reload tree on edit!                     │
│  └──────────────────────────────────────────────────┘
├─────────────────────────────────────────────────────┤
│        Change Detection & Immutability               │
│  • OnPush strategy (prevent unnecessary re-renders) │
│  • Immutable data updates (spread operators)        │
│  • Explicit form value propagation to model         │
└─────────────────────────────────────────────────────┘
├─────────────────────────────────────────────────────┤
│           Service Layer (API + Rollback)            │
│  • Optimistic update to component state             │
│  • Save to backend (non-blocking)                   │
│  • Rollback on error (restore previous value)       │
└─────────────────────────────────────────────────────┘
```

---

## Why This Pattern Works

### 1. **Maintains Tree Stability**

```typescript
// GOOD: Scoped state for expand/collapse
expandedNodes$ = new BehaviorSubject<Set<string>>(new Set());

// During edit, expand state NEVER changes
handleCellEdit(nodeId: string, field: string, value: any) {
  // Expand state is UNCHANGED during edit
  const currentExpanded = this.expandedNodes$.value;

  // Update data in-place without tree reload
  this.updateNodeDataLocally(nodeId, field, value);

  // Save to backend (non-blocking)
  this.service.updateNode(nodeId, field, value).subscribe({
    error: () => this.rollback(nodeId, field)
  });
}
```

### 2. **Reactive Forms per Row (Not Global)**

```typescript
// Component
nodeEditForms = new Map<string, FormGroup>();

getOrCreateEditForm(nodeId: string): FormGroup {
  if (!this.nodeEditForms.has(nodeId)) {
    this.nodeEditForms.set(nodeId, this.fb.group({
      status: ['', Validators.required],
      progress: [0, [Validators.required, Validators.min(0), Validators.max(100)]]
    }));
  }
  return this.nodeEditForms.get(nodeId)!;
}

// Template
<app-tree-node
  *ngFor="let node of treeData"
  [node]="node"
  [editForm]="getOrCreateEditForm(node.id)"
  [isEditing]="editingCellKey$ | async"
  (save)="onSaveCell($event)">
</app-tree-node>
```

### 3. **Optimistic Updates with Rollback**

```typescript
handleCellBlur(nodeId: string, field: string, newValue: any) {
  // Capture previous value for rollback
  const previousValue = this.getNodeFieldValue(nodeId, field);

  // 1. Immediate UI update (optimistic)
  this.updateNodeDataLocally(nodeId, field, newValue);

  // 2. Clear edit mode
  this.editingCellKey$.next(null);

  // 3. Backend save (non-blocking)
  this.service.updateNode(nodeId, field, newValue).subscribe({
    next: () => {
      console.log('Saved successfully');
      // Optional: emit analytics/notification
    },
    error: (err) => {
      // Rollback on error
      this.updateNodeDataLocally(nodeId, field, previousValue);
      this.showErrorNotification(
        `Failed to save ${field}. Changes reverted.`
      );
    }
  });
}

// Helper: Update node WITHOUT tree re-initialization
private updateNodeDataLocally(nodeId: string, field: string, value: any) {
  const node = this.findNodeById(nodeId);
  if (node) {
    // IMPORTANT: Mutation on object, not replacing entire tree
    (node as any)[field] = value;
  }
}
```

---

## Rationale: Why This is Best

| Aspect | Local Component State | Why It Wins |
|--------|----------------------|-----------|
| **Expand/Collapse Stability** | ✓ Separate BehaviorSubject | State never refreshes during edits |
| **Form State Isolation** | ✓ Per-row FormGroups | Only affected row re-renders |
| **Change Detection** | ✓ OnPush + Immutable | Minimal unnecessary renders |
| **Rollback Capability** | ✓ Service layer handles | No data corruption on failure |
| **Performance** | ✓ Optimistic updates | Instant user feedback |
| **Complexity** | ✓ Moderate | Less than service-first patterns |
| **Testability** | ✓ High | Component state is predictable |
| **Memory** | ✓ Efficient | Forms disposed on node removal |

---

## Alternatives Considered

### Alternative 1: Full Service State Management
```typescript
// State management at service level (NgRx/Akita style)
treeData$ = this.store.select(state => state.treeData);
expandedNodes$ = this.store.select(state => state.expandedNodes);
editingCell$ = this.store.select(state => state.editingCell);
```

**Pros:**
- Centralized, highly predictable
- Great for multi-component coordination
- Excellent for debugging (Redux DevTools)

**Cons:**
- Overkill for single-component tree editing
- Boilerplate (actions, reducers, effects)
- Context switch overhead for simple edits
- **State sync problems**: Service update can trigger tree reload

**Verdict:** ❌ Use only if app-wide state coordination needed (e.g., Dashboard + Sidebar showing same tree)

---

### Alternative 2: Direct Template Two-Way Binding
```typescript
// Template
<input [(ngModel)]="node.status" (blur)="onSave(node)">
```

**Pros:**
- Minimal boilerplate
- Simple to understand

**Cons:**
- ❌ No form validation (Reactive Forms missing)
- ❌ No rollback capability
- ❌ No async handling during save
- ❌ Tree can reload, breaking expand state

**Verdict:** ❌ Use only for non-critical fields (notes, temporary tags)

---

### Alternative 3: Modal Dialog Pattern
```typescript
// Edit in modal instead of inline
openEditDialog(node) {
  const dialogRef = this.dialog.open(EditNodeDialog, { data: node });
  dialogRef.afterClosed().subscribe(result => {
    if (result) this.saveNode(result);
  });
}
```

**Pros:**
- No expand state problems (modal is separate)
- Larger form surface area possible
- Clear edit/cancel flow

**Cons:**
- Context switch (user leaves tree)
- Multiple clicks needed
- Doesn't meet "inline" requirement
- Slower workflow

**Verdict:** ⚠️ Hybrid approach: Use inline for quick edits (status, progress), modal for complex forms (full details)

---

## Code Guidance: Key Techniques

### Technique 1: Prevent Tree Re-Initialization

```typescript
import { ChangeDetectionStrategy, Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-project-tree',
  changeDetection: ChangeDetectionStrategy.OnPush, // ← Key: OnPush strategy
  template: `...`
})
export class ProjectTreeComponent implements OnInit {
  // Never reload this on edit
  treeData: TreeNode[] = [];

  // Separate state streams
  expandedNodes$ = new BehaviorSubject<Set<string>>(new Set());
  editingCellKey$ = new BehaviorSubject<string | null>(null);

  constructor(private fb: FormBuilder, private nodeService: NodeService) {}

  ngOnInit() {
    // Load tree ONCE on init
    this.nodeService.getTreeData().subscribe(data => {
      this.treeData = data;
      // Don't trigger re-initialization on edits
    });
  }

  // ❌ DON'T do this:
  // private refreshTree() {
  //   this.nodeService.getTreeData().subscribe(data => {
  //     this.treeData = data; // ← This loses expand/collapse state!
  //   });
  // }

  // ✓ DO this instead:
  private updateNodeLocally(nodeId: string, updates: Partial<TreeNode>) {
    const node = this.findNodeById(this.treeData, nodeId);
    if (node) {
      Object.assign(node, updates); // Mutate in-place (expand state safe)
    }
  }

  private findNodeById(nodes: TreeNode[], id: string): TreeNode | undefined {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children?.length) {
        const found = this.findNodeById(node.children, id);
        if (found) return found;
      }
    }
    return undefined;
  }
}
```

### Technique 2: Per-Row Reactive Forms with Lazy Creation

```typescript
export class ProjectTreeComponent {
  private nodeEditForms = new Map<string, FormGroup>();

  constructor(private fb: FormBuilder) {}

  getOrCreateEditForm(node: TreeNode): FormGroup {
    if (!this.nodeEditForms.has(node.id)) {
      this.nodeEditForms.set(node.id, this.createEditForm(node));
    }
    return this.nodeEditForms.get(node.id)!;
  }

  private createEditForm(node: TreeNode): FormGroup {
    return this.fb.group({
      status: [node.status, Validators.required],
      progress: [node.progress, [Validators.required, Validators.min(0), Validators.max(100)]],
      assignee: [node.assigneeId, Validators.required]
    });
  }

  // Clean up when node is removed
  onNodeRemoved(nodeId: string) {
    this.nodeEditForms.delete(nodeId);
  }

  // Get current form state for saving
  getSavePayload(nodeId: string): UpdateNodeDto | null {
    const form = this.nodeEditForms.get(nodeId);
    return form?.valid ? form.value : null;
  }
}
```

### Technique 3: Optimistic Update with Error Rollback

```typescript
export class ProjectTreeComponent {
  private previousValues = new Map<string, any>();

  onCellEdit(nodeId: string, fieldName: string, newValue: any) {
    // 1. Capture previous state
    const node = this.findNodeById(this.treeData, nodeId);
    const previousValue = node?.[fieldName];

    this.previousValues.set(`${nodeId}:${fieldName}`, previousValue);

    // 2. Optimistic UI update (immediate feedback)
    this.updateNodeLocally(nodeId, { [fieldName]: newValue });

    // 3. Exit edit mode
    this.editingCellKey$.next(null);

    // 4. Save to backend (fire and forget with error handling)
    this.nodeService.updateNode(nodeId, fieldName, newValue).subscribe({
      next: (response) => {
        console.log(`Saved ${fieldName} successfully`);
        // Optional: Update any computed fields from response
        this.updateNodeLocally(nodeId, response);
      },
      error: (error) => {
        // Rollback to previous value
        this.updateNodeLocally(nodeId, { [fieldName]: previousValue });

        // Show error feedback
        this.toastr.error(
          `Failed to save ${fieldName}: ${error.error?.message || 'Unknown error'}`,
          'Save Failed'
        );

        // Optional: Retry button
        console.warn('Rollback completed', { nodeId, fieldName, previousValue });
      }
    });
  }

  private updateNodeLocally(nodeId: string, updates: any) {
    const node = this.findNodeById(this.treeData, nodeId);
    if (node) {
      // Direct mutation (safe because we're not reloading tree)
      Object.assign(node, updates);

      // If OnPush strategy, manually trigger change detection for this node
      // (ChangeDetectorRef.markForCheck() if needed)
    }
  }
}
```

### Technique 4: Handling Complex Nested Updates

```typescript
// When editing status/progress affects other fields (e.g., child progress calculation)
onProgressChanged(nodeId: string, newProgress: number) {
  const node = this.findNodeById(this.treeData, nodeId);

  // Optimistic update
  this.updateNodeLocally(nodeId, {
    progress: newProgress,
    updatedAt: new Date().toISOString(),
    lastModifiedBy: this.currentUser.id
  });

  // If child progress depends on parent, cascade update
  if (node?.children?.length) {
    node.children.forEach(child => {
      // Recalculate child status if dependent
      const newChildStatus = this.calculateChildStatus(child, newProgress);
      this.updateNodeLocally(child.id, { status: newChildStatus });
    });
  }

  // Save to backend
  this.nodeService.updateNode(nodeId, { progress: newProgress }).subscribe({
    // ... error handling with rollback
  });
}
```

### Technique 5: Validating Before Blur (Prevent Invalid States)

```typescript
@Component({
  template: `
    <input
      type="number"
      [formControl]="progressControl"
      (blur)="onProgressBlur()"
      min="0"
      max="100">
    <span class="error" *ngIf="progressControl.invalid && progressControl.touched">
      {{ getErrorMessage(progressControl) }}
    </span>
  `
})
export class ProjectCellComponent {
  @Input() nodeId!: string;
  @Input() progressControl!: FormControl;
  @Output() save = new EventEmitter<number>();

  onProgressBlur() {
    // Only save if valid
    if (this.progressControl.valid) {
      this.save.emit(this.progressControl.value);
    } else {
      // Don't save, keep in edit mode
      this.progressControl.markAsTouched();
    }
  }

  getErrorMessage(control: FormControl): string {
    if (control.hasError('required')) return 'Progress is required';
    if (control.hasError('min')) return 'Progress must be 0 or more';
    if (control.hasError('max')) return 'Progress cannot exceed 100';
    return 'Invalid value';
  }
}
```

---

## Implementation Checklist

- [ ] **State Setup**
  - [ ] Create separate BehaviorSubjects for expandedNodes, editingCell, selectedNode
  - [ ] Load tree data once in ngOnInit (never reload on edit)
  - [ ] Use ChangeDetectionStrategy.OnPush

- [ ] **Form Management**
  - [ ] Create lazy FormGroups per row (Map<nodeId, FormGroup>)
  - [ ] Initialize forms only when entering edit mode
  - [ ] Dispose forms when nodes are removed

- [ ] **Edit Flow**
  - [ ] Double-click or edit button to enter edit mode
  - [ ] Focus on input field automatically
  - [ ] Exit on blur (save on valid)
  - [ ] Exit on Escape key (cancel without save)

- [ ] **Optimistic Updates**
  - [ ] Capture previous value before mutation
  - [ ] Update UI immediately (no loading state needed)
  - [ ] Send update to backend (async, non-blocking)
  - [ ] Rollback on error with user notification

- [ ] **Testing**
  - [ ] Expand node, edit child, verify expanded state maintained
  - [ ] Edit, then scroll, verify no re-render collapse
  - [ ] Edit invalid value, blur, verify error shown
  - [ ] Edit, simulate network error, verify rollback
  - [ ] Edit multiple nodes in sequence, verify all persist

---

## Example: Complete Implementation

```typescript
// shared/tree-editor.component.ts
import { Component, Input, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

export interface TreeNode {
  id: string;
  name: string;
  status: string;
  progress: number;
  assigneeId?: number;
  children?: TreeNode[];
}

@Component({
  selector: 'app-tree-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tree-editor">
      <app-tree-node
        *ngFor="let node of treeData; trackBy: trackByNodeId"
        [node]="node"
        [expandedNodes]="expandedNodes$ | async"
        [editingCellKey]="editingCellKey$ | async"
        [form]="getOrCreateEditForm(node)"
        (toggle)="toggleExpanded(node.id)"
        (save)="onCellSave($event)"
        (edit)="onEditStart(node)">
      </app-tree-node>
    </div>
  `
})
export class TreeEditorComponent implements OnInit {
  @Input() service: any; // NodeService

  treeData: TreeNode[] = [];
  expandedNodes$ = new BehaviorSubject<Set<string>>(new Set());
  editingCellKey$ = new BehaviorSubject<string | null>(null);

  private nodeEditForms = new Map<string, FormGroup>();
  private previousValues = new Map<string, any>();

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadTreeData();
  }

  private loadTreeData() {
    this.service.getTreeData().subscribe((data: TreeNode[]) => {
      this.treeData = data;
      this.cdr.markForCheck();
    });
  }

  getOrCreateEditForm(node: TreeNode): FormGroup {
    if (!this.nodeEditForms.has(node.id)) {
      this.nodeEditForms.set(node.id, this.fb.group({
        status: [node.status, Validators.required],
        progress: [node.progress, [Validators.required, Validators.min(0), Validators.max(100)]]
      }));
    }
    return this.nodeEditForms.get(node.id)!;
  }

  toggleExpanded(nodeId: string) {
    const current = new Set(this.expandedNodes$.value);
    current.has(nodeId) ? current.delete(nodeId) : current.add(nodeId);
    this.expandedNodes$.next(current);
  }

  onEditStart(node: TreeNode) {
    this.editingCellKey$.next(node.id);
  }

  onCellSave(event: { nodeId: string; fieldName: string; value: any }) {
    const { nodeId, fieldName, value } = event;
    const node = this.findNodeById(this.treeData, nodeId);

    if (!node) return;

    // Capture previous value
    const previousValue = (node as any)[fieldName];
    this.previousValues.set(`${nodeId}:${fieldName}`, previousValue);

    // Optimistic update
    this.updateNodeLocally(nodeId, { [fieldName]: value });
    this.editingCellKey$.next(null);

    // Backend save
    this.service.updateNode(nodeId, fieldName, value).subscribe({
      next: () => console.log('Saved'),
      error: () => {
        // Rollback
        this.updateNodeLocally(nodeId, { [fieldName]: previousValue });
        this.cdr.markForCheck();
      }
    });
  }

  private updateNodeLocally(nodeId: string, updates: any) {
    const node = this.findNodeById(this.treeData, nodeId);
    if (node) {
      Object.assign(node, updates);
    }
  }

  private findNodeById(nodes: TreeNode[], id: string): TreeNode | undefined {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children?.length) {
        const found = this.findNodeById(node.children, id);
        if (found) return found;
      }
    }
    return undefined;
  }

  trackByNodeId(index: number, node: TreeNode) {
    return node.id;
  }
}
```

---

## Best Practices Summary

✓ **Do:**
- Use ChangeDetectionStrategy.OnPush to minimize renders
- Keep expand/collapse state separate from data state
- Create FormGroups lazily (only when needed)
- Update node objects in-place (don't reload tree)
- Implement rollback on backend errors
- Use trackBy in *ngFor to preserve DOM identity

✗ **Don't:**
- Reload entire tree on every edit
- Use two-way binding with [(ngModel)] for editable fields
- Store all form state in parent component
- Update data without user feedback during async saves
- Forget to dispose FormGroups when nodes are removed

---

## Performance Optimization Tips

1. **Virtual Scrolling** (for large trees >1000 nodes)
   ```typescript
   <cdk-virtual-scroll-viewport itemSize="40" class="tree-viewport">
     <app-tree-node *cdkVirtualFor="let node of treeData"></app-tree-node>
   </cdk-virtual-scroll-viewport>
   ```

2. **Debounce Rapid Edits**
   ```typescript
   onProgressChanged$ = new Subject<{ nodeId: string; value: number }>();

   ngOnInit() {
     this.onProgressChanged$.pipe(
       debounceTime(500),
       distinctUntilChanged(),
       switchMap(event => this.service.updateNode(event.nodeId, 'progress', event.value))
     ).subscribe();
   }
   ```

3. **Memoize Form Creation**
   - Already covered in technique: lazy FormGroup creation

---

## Common Pitfalls & Solutions

| Pitfall | Solution |
|---------|----------|
| Expand state lost on edit | Keep expand state in separate BehaviorSubject, never reload tree |
| Form values not syncing to template | Use FormGroup with formControlName binding |
| Duplicate network requests | Track pending saves with AbortController or switchMap |
| Memory leaks from FormGroups | Clean up in onNodeRemoved or component destroy |
| Validation messages appear too late | Mark field as touched on blur, show errors immediately |

---

## References & Further Reading

- **Angular Reactive Forms:** https://angular.io/guide/reactive-forms
- **Change Detection Strategy:** https://angular.io/api/core/ChangeDetectionStrategy
- **RxJS Operators (debounceTime, switchMap):** https://rxjs.dev/guide/operators
- **Virtual Scrolling (CDK):** https://material.angular.io/cdk/scrolling/overview
- **Tree Data Structure Patterns:** https://refactoring.guru/design-patterns/composite

---

## Appendix: TypeScript Types for SaasFlow Integration

```typescript
// For Projects with inline status/progress editing
export interface ProjectNode extends TreeNode {
  projectId: string;
  status: 'planning' | 'in-progress' | 'review' | 'completed' | 'blocked';
  progress: number; // 0-100
  assigneeId: number;
  dueDate?: string;
  milestone?: string;
  parentProjectId?: string;
  children?: ProjectNode[];
}

// For Tasks with inline editing
export interface TaskNode extends TreeNode {
  taskId: string;
  objective: string;
  status: 'backlog' | 'ready' | 'in-progress' | 'review' | 'done' | 'blocked';
  progress: number;
  size: number; // S=1, M=2, L=3
  assigneeId?: number;
  parentTaskId?: string;
  children?: TaskNode[];
}
```

---

**Document Version:** 1.0
**Last Updated:** February 2026
**Status:** Ready for Implementation
