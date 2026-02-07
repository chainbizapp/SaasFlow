/**
 * Inline Editing Implementation Guide for SaasFlow Tree Views
 *
 * This file contains production-ready TypeScript examples for implementing
 * inline editing in Angular tree views while maintaining state stability.
 *
 * Target: Task & Project hierarchical views
 * Stack: Angular 21, RxJS, Reactive Forms
 */

// ============================================================================
// PART 1: STATE MANAGEMENT SERVICE (Shared Layer)
// ============================================================================

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, switchMap, catchError, finalize } from 'rxjs/operators';

/**
 * Manages tree UI state independent of data mutations.
 * This ensures expand/collapse state persists during edits.
 */
@Injectable({ providedIn: 'root' })
export class TreeStateService {
  private expandedNodesSubject = new BehaviorSubject<Set<string>>(new Set());
  public expandedNodes$ = this.expandedNodesSubject.asObservable();

  private editingCellSubject = new BehaviorSubject<string | null>(null);
  public editingCell$ = this.editingCellSubject.asObservable();

  private selectedNodeSubject = new BehaviorSubject<string | null>(null);
  public selectedNode$ = this.selectedNodeSubject.asObservable();

  private loadingSubject = new BehaviorSubject<Set<string>>(new Set());
  public loading$ = this.loadingSubject.asObservable();

  /**
   * Toggle node expanded state without affecting other state.
   * Safe to call during edits.
   */
  toggleNodeExpanded(nodeId: string): void {
    const current = new Set(this.expandedNodesSubject.value);
    current.has(nodeId) ? current.delete(nodeId) : current.add(nodeId);
    this.expandedNodesSubject.next(current);
  }

  /**
   * Enter edit mode for a specific cell.
   * Only one cell can be edited at a time.
   */
  startEditingCell(nodeId: string, fieldName: string): void {
    this.editingCellSubject.next(`${nodeId}:${fieldName}`);
  }

  /**
   * Exit edit mode without saving.
   */
  cancelEditing(): void {
    this.editingCellSubject.next(null);
  }

  /**
   * Mark a node as loading (for async operations).
   */
  setNodeLoading(nodeId: string, isLoading: boolean): void {
    const current = new Set(this.loadingSubject.value);
    isLoading ? current.add(nodeId) : current.delete(nodeId);
    this.loadingSubject.next(current);
  }

  /**
   * Get current expanded nodes as Set (for programmatic checks).
   */
  getExpandedNodes(): Set<string> {
    return new Set(this.expandedNodesSubject.value);
  }

  /**
   * Restore expanded state from persisted data (e.g., localStorage).
   */
  restoreExpandedState(nodeIds: string[]): void {
    this.expandedNodesSubject.next(new Set(nodeIds));
  }
}

// ============================================================================
// PART 2: COMPONENT WITH OPTIMISTIC UPDATES
// ============================================================================

import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface ProjectNode {
  id: string;
  name: string;
  status: 'planning' | 'active' | 'completed' | 'blocked';
  progress: number;
  assigneeId?: number;
  dueDate?: string;
  children?: ProjectNode[];
  // Internal tracking
  _parentId?: string;
  _level?: number;
}

export interface UpdateNodePayload {
  fieldName: string;
  newValue: any;
  previousValue: any;
}

/**
 * Complete tree component with inline editing, expand/collapse stability,
 * and optimistic updates with rollback.
 */
@Component({
  selector: 'app-project-tree-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tree-editor">
      <!-- Controls Bar -->
      <div class="tree-controls">
        <button (click)="expandAll()">Expand All</button>
        <button (click)="collapseAll()">Collapse All</button>
      </div>

      <!-- Tree -->
      <div class="tree-container">
        <app-tree-row
          *ngFor="let node of flattenedTree; trackBy: trackByNodeId"
          [node]="node"
          [level]="node._level || 0"
          [isExpanded]="(expandedNodes$ | async)?.has(node.id)"
          [isEditing]="(editingCell$ | async) === \`\${node.id}:status\`"
          [editForm]="getOrCreateEditForm(node)"
          (toggleExpand)="treeState.toggleNodeExpanded(node.id)"
          (startEdit)="onStartEdit(node)"
          (cancelEdit)="treeState.cancelEditing()"
          (saveField)="onSaveField($event)">
        </app-tree-row>
      </div>
    </div>
  `,
  styles: [`
    .tree-editor { padding: 16px; }
    .tree-controls { margin-bottom: 16px; display: flex; gap: 8px; }
    .tree-container { background: white; border-radius: 8px; }
  `]
})
export class ProjectTreeEditorComponent implements OnInit {
  expandedNodes$ = this.treeState.expandedNodes$;
  editingCell$ = this.treeState.editingCell$;
  loading$ = this.treeState.loading$;

  projectData: ProjectNode[] = [];

  // Cache of edit forms (one per node)
  private nodeEditForms = new Map<string, FormGroup>();

  // Track previous values for rollback
  private previousValues = new Map<string, any>();

  constructor(
    public treeState: TreeStateService,
    private projectService: ProjectService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadProjectTree();
  }

  /**
   * Load tree data once on init.
   * Never reload on edit to preserve expand state.
   */
  private loadProjectTree() {
    this.projectService.getProjectTree().subscribe({
      next: (data) => {
        this.projectData = data;
        this.enrichNodeMetadata(this.projectData);
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Failed to load projects', err)
    });
  }

  /**
   * Add metadata (_level, _parentId) for rendering.
   */
  private enrichNodeMetadata(nodes: ProjectNode[], level = 0, parentId?: string) {
    nodes.forEach(node => {
      node._level = level;
      node._parentId = parentId;
      if (node.children?.length) {
        this.enrichNodeMetadata(node.children, level + 1, node.id);
      }
    });
  }

  /**
   * Flatten tree for template rendering.
   * Respects expand/collapse state.
   */
  get flattenedTree(): ProjectNode[] {
    const expanded = this.treeState.getExpandedNodes();
    const result: ProjectNode[] = [];

    const traverse = (nodes: ProjectNode[]) => {
      nodes.forEach(node => {
        result.push(node);
        if (expanded.has(node.id) && node.children?.length) {
          traverse(node.children);
        }
      });
    };

    traverse(this.projectData);
    return result;
  }

  /**
   * Lazy-create or retrieve edit form for a node.
   */
  getOrCreateEditForm(node: ProjectNode): FormGroup {
    if (!this.nodeEditForms.has(node.id)) {
      this.nodeEditForms.set(node.id, this.createEditForm(node));
    }
    return this.nodeEditForms.get(node.id)!;
  }

  /**
   * Create form with validation rules.
   */
  private createEditForm(node: ProjectNode): FormGroup {
    return this.fb.group({
      status: [node.status, Validators.required],
      progress: [node.progress, [Validators.required, Validators.min(0), Validators.max(100)]],
      assigneeId: [node.assigneeId, Validators.required]
    });
  }

  /**
   * User initiates edit mode on a node.
   */
  onStartEdit(node: ProjectNode): void {
    this.treeState.startEditingCell(node.id, 'status');
  }

  /**
   * User saves a field (on blur or Enter key).
   */
  onSaveField(event: { nodeId: string; fieldName: string; value: any }): void {
    const { nodeId, fieldName, value } = event;
    const node = this.findNodeById(this.projectData, nodeId);

    if (!node) return;

    // Validation
    const form = this.nodeEditForms.get(nodeId);
    if (form?.invalid) {
      console.warn('Form validation failed', form.errors);
      return;
    }

    // Capture previous value for rollback
    const previousValue = (node as any)[fieldName];
    this.previousValues.set(`${nodeId}:${fieldName}`, previousValue);

    // 1. Optimistic UI update (immediate feedback)
    this.optimisticUpdate(nodeId, fieldName, value);
    this.treeState.cancelEditing();

    // 2. Save to backend (non-blocking)
    this.treeState.setNodeLoading(nodeId, true);

    this.projectService.updateProjectField(nodeId, fieldName, value).subscribe({
      next: (response) => {
        console.log(`✓ Saved ${fieldName} = ${value}`);
        // Optional: merge response data if backend returns computed fields
        this.optimisticUpdate(nodeId, fieldName, response[fieldName]);
      },
      error: (error) => {
        // Rollback on error
        this.optimisticUpdate(nodeId, fieldName, previousValue);
        console.error(`✗ Failed to save ${fieldName}:`, error);

        // Show error notification
        alert(
          `Failed to save ${fieldName}: ${error.error?.message || error.message}`
        );
      },
      finalize: () => {
        this.treeState.setNodeLoading(nodeId, false);
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Update node data locally without reloading tree.
   * This preserves expand/collapse state.
   */
  private optimisticUpdate(nodeId: string, fieldName: string, value: any) {
    const node = this.findNodeById(this.projectData, nodeId);
    if (node) {
      (node as any)[fieldName] = value;
      this.cdr.markForCheck();
    }
  }

  /**
   * Find node anywhere in tree hierarchy.
   */
  private findNodeById(nodes: ProjectNode[], id: string): ProjectNode | undefined {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children?.length) {
        const found = this.findNodeById(node.children, id);
        if (found) return found;
      }
    }
    return undefined;
  }

  /**
   * Expand all nodes at once.
   */
  expandAll(): void {
    const allNodeIds = this.getAllNodeIds(this.projectData);
    this.treeState.restoreExpandedState(allNodeIds);
  }

  /**
   * Collapse all nodes at once.
   */
  collapseAll(): void {
    this.treeState.restoreExpandedState([]);
  }

  /**
   * Recursively collect all node IDs.
   */
  private getAllNodeIds(nodes: ProjectNode[]): string[] {
    const ids: string[] = [];
    const traverse = (nodes: ProjectNode[]) => {
      nodes.forEach(node => {
        ids.push(node.id);
        if (node.children?.length) traverse(node.children);
      });
    };
    traverse(nodes);
    return ids;
  }

  /**
   * TrackBy function for *ngFor performance.
   */
  trackByNodeId(index: number, node: ProjectNode): string {
    return node.id;
  }

  /**
   * Clean up when component destroys.
   */
  ngOnDestroy() {
    this.nodeEditForms.clear();
    this.previousValues.clear();
  }
}

// ============================================================================
// PART 3: CHILD ROW COMPONENT (Reusable)
// ============================================================================

/**
 * Individual tree row with inline editing.
 * Receives form state from parent, emits save/cancel events.
 */
@Component({
  selector: 'app-tree-row',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="tree-row" [style.paddingLeft.px]="level * 24">
      <!-- Expand/Collapse Toggle -->
      <button
        class="expand-btn"
        (click)="toggleExpand()"
        *ngIf="node.children?.length">
        <i [class]="isExpanded ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
      </button>
      <span class="expand-placeholder" *ngIf="!node.children?.length"></span>

      <!-- Node Name -->
      <span class="node-name">{{ node.name }}</span>

      <!-- Status (Editable) -->
      <div class="cell status-cell" [class.editing]="isEditing">
        <span *ngIf="!isEditing" class="view-mode">{{ node.status }}</span>
        <select
          *ngIf="isEditing"
          [formControl]="statusControl"
          (blur)="onBlur()"
          (keydown.escape)="cancelEdit()">
          <option value="planning">Planning</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <!-- Progress (Editable) -->
      <div class="cell progress-cell">
        <input
          type="number"
          [value]="node.progress"
          min="0"
          max="100"
          (blur)="onProgressBlur($event)"
          placeholder="0%">
      </div>

      <!-- Actions -->
      <div class="actions">
        <button
          (click)="startEdit()"
          *ngIf="!isEditing"
          class="edit-btn">
          <i class="bi-pencil"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .tree-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }
    .expand-btn, .expand-placeholder { width: 24px; }
    .node-name { flex: 1; font-weight: 500; }
    .cell { padding: 4px 8px; }
    .status-cell.editing select { border: 1px solid #2563eb; }
    .progress-cell input { width: 80px; padding: 4px; border: 1px solid #e5e7eb; }
    .actions { display: flex; gap: 4px; }
  `]
})
export class TreeRowComponent {
  @Input() node!: ProjectNode;
  @Input() level = 0;
  @Input() isExpanded = false;
  @Input() isEditing = false;
  @Input() editForm!: FormGroup;

  @Output() toggleExpand = new EventEmitter<void>();
  @Output() startEdit = new EventEmitter<void>();
  @Output() cancelEdit = new EventEmitter<void>();
  @Output() saveField = new EventEmitter<{
    nodeId: string;
    fieldName: string;
    value: any;
  }>();

  get statusControl(): any {
    return this.editForm?.get('status');
  }

  onBlur() {
    this.saveField.emit({
      nodeId: this.node.id,
      fieldName: 'status',
      value: this.statusControl.value
    });
  }

  onProgressBlur(event: any) {
    const value = parseInt(event.target.value, 10);
    if (!isNaN(value)) {
      this.saveField.emit({
        nodeId: this.node.id,
        fieldName: 'progress',
        value
      });
    }
  }
}

// ============================================================================
// PART 4: API SERVICE
// ============================================================================

import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private apiUrl = `${environment.apiUrl}/projects`;

  constructor(private http: HttpClient) {}

  /**
   * Fetch complete project tree.
   */
  getProjectTree(): Observable<ProjectNode[]> {
    return this.http.get<ProjectNode[]>(`${this.apiUrl}/tree`);
  }

  /**
   * Update a single field on a project (optimized for inline editing).
   */
  updateProjectField(
    projectId: string,
    fieldName: string,
    value: any
  ): Observable<Partial<ProjectNode>> {
    return this.http.patch<Partial<ProjectNode>>(
      `${this.apiUrl}/${projectId}`,
      { [fieldName]: value }
    );
  }

  /**
   * Batch update multiple projects (for multi-select operations).
   */
  batchUpdateProjects(
    projectIds: string[],
    updates: Partial<ProjectNode>
  ): Observable<ProjectNode[]> {
    return this.http.patch<ProjectNode[]>(
      `${this.apiUrl}/batch`,
      { projectIds, updates }
    );
  }
}

// ============================================================================
// PART 5: VALIDATION & ERROR HANDLING UTILITIES
// ============================================================================

/**
 * Custom validator: Check if new value is different from previous.
 * Prevents redundant saves.
 */
export function noChangeValidator(previousValue: any) {
  return (control: any) => {
    return control.value === previousValue ? { noChange: true } : null;
  };
}

/**
 * Handle async validation (check if name already exists).
 */
export function uniqueProjectNameValidator(projectService: ProjectService) {
  return (control: any) => {
    return projectService.checkProjectNameExists(control.value).pipe(
      switchMap((exists: boolean) => {
        return exists ? [{ nameTaken: true }] : [];
      }),
      catchError(() => throwError(() => new Error('Validation error')))
    );
  };
}

/**
 * Enhanced error handler for inline edits.
 */
export function handleEditError(
  error: any,
  context: { nodeId: string; fieldName: string; previousValue: any }
) {
  const { nodeId, fieldName, previousValue } = context;

  if (error.status === 409) {
    // Conflict: data changed on server
    return {
      type: 'conflict',
      message: `${fieldName} was modified. Please refresh.`,
      action: 'reload'
    };
  } else if (error.status === 422) {
    // Validation error
    return {
      type: 'validation',
      message: error.error.message || `Invalid ${fieldName}`,
      action: 'keep-editing'
    };
  } else if (error.status === 403) {
    // Permission denied
    return {
      type: 'forbidden',
      message: 'You do not have permission to edit this field.',
      action: 'revert'
    };
  } else {
    // Network or server error
    return {
      type: 'error',
      message: 'Failed to save. Please try again.',
      action: 'retry'
    };
  }
}

// ============================================================================
// PART 6: ADVANCED: MULTI-FIELD EDITING WITH DEPENDENCY TRACKING
// ============================================================================

/**
 * For complex scenarios where editing one field affects others.
 * Example: Changing parent project recalculates child progress.
 */
export class DependentFieldUpdateHandler {
  /**
   * When parent progress changes, cascade to children.
   */
  static handleParentProgressChange(
    parentNode: ProjectNode,
    newProgress: number
  ): Map<string, number> {
    const updates = new Map<string, number>();

    if (parentNode.children?.length) {
      parentNode.children.forEach(child => {
        // Example logic: If parent is 100%, all children should be >= parent
        if (newProgress === 100 && child.progress < 100) {
          updates.set(child.id, 100);
        }
        // Example logic: If parent is 0%, all children should be 0%
        if (newProgress === 0 && child.progress > 0) {
          updates.set(child.id, 0);
        }
      });
    }

    return updates;
  }

  /**
   * When status changes, validate dependent fields.
   */
  static validateStatusTransition(
    currentStatus: string,
    newStatus: string
  ): { valid: boolean; message?: string } {
    const validTransitions: Record<string, string[]> = {
      planning: ['active', 'blocked'],
      active: ['completed', 'blocked', 'planning'],
      blocked: ['active', 'planning'],
      completed: ['planning'] // Can reopen if needed
    };

    const allowed = validTransitions[currentStatus] || [];
    const isValid = allowed.includes(newStatus);

    return {
      valid: isValid,
      message: !isValid
        ? `Cannot transition from ${currentStatus} to ${newStatus}`
        : undefined
    };
  }
}

// ============================================================================
// PART 7: USAGE EXAMPLE IN MODULE
// ============================================================================

/**
 * app.module.ts or feature.module.ts
 */
// @NgModule({
//   imports: [
//     CommonModule,
//     ReactiveFormsModule,
//     ProjectTreeEditorComponent,
//     TranslateModule
//   ],
//   providers: [
//     TreeStateService,
//     ProjectService
//   ]
// })
// export class ProjectManagementModule {}

// In your route:
// {
//   path: 'projects',
//   component: ProjectTreeEditorComponent
// }

// ============================================================================
// PART 8: TESTING STRATEGIES
// ============================================================================

/**
 * Example unit test for inline editing.
 */
// describe('ProjectTreeEditorComponent', () => {
//   let component: ProjectTreeEditorComponent;
//   let fixture: ComponentFixture<ProjectTreeEditorComponent>;
//   let service: ProjectService;
//
//   beforeEach(async () => {
//     await TestBed.configureTestingModule({
//       imports: [ProjectTreeEditorComponent],
//       providers: [ProjectService, TreeStateService]
//     }).compileComponents();
//
//     fixture = TestBed.createComponent(ProjectTreeEditorComponent);
//     component = fixture.componentInstance;
//     service = TestBed.inject(ProjectService);
//   });
//
//   it('should maintain expand state during edit', (done) => {
//     const mockData = [
//       {
//         id: '1',
//         name: 'Project A',
//         status: 'active',
//         progress: 50,
//         children: [{ id: '1-1', name: 'Task', status: 'planning', progress: 0 }]
//       }
//     ];
//
//     spyOn(service, 'getProjectTree').and.returnValue(of(mockData));
//     fixture.detectChanges();
//
//     // Expand node
//     component.treeState.toggleNodeExpanded('1');
//     expect(component.treeState.getExpandedNodes().has('1')).toBe(true);
//
//     // Edit node
//     component.onSaveField({ nodeId: '1', fieldName: 'status', value: 'completed' });
//
//     // Verify expand state still set
//     setTimeout(() => {
//       expect(component.treeState.getExpandedNodes().has('1')).toBe(true);
//       done();
//     }, 100);
//   });
// });

export {};
