import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CdkDragDrop, moveItemInArray, transferArrayItem, DragDropModule } from '@angular/cdk/drag-drop';
import { TranslateModule } from '@ngx-translate/core';
import { TaskService, TaskItem } from '../../services/task.service';
import { TeamService, TeamMember } from '../../../../core/services/team.service';
import { ProjectService } from '../../../../core/services/sales/project.service';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskModalComponent } from '../task-modal/task-modal.component';
import { TaskDetailComponent } from '../task-detail/task-detail.component';

interface BoardColumn {
  id: number;
  name: string;
  wipLimit: number;
  systemType: number;
  tasks: TaskItem[];
  filteredTasks: TaskItem[];
}

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, DragDropModule, RouterModule, TranslateModule, TaskCardComponent, TaskModalComponent, TaskDetailComponent],
  styles: [`
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 0.5rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    }
    .cdk-drag-placeholder {
      opacity: 0;
    }
    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
    .task-list.cdk-drop-list-dragging .task-card-wrapper:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `],
  template: `
    <div class="h-full flex flex-col bg-gray-50/50">
      
      <!-- Top Bar -->
      <div class="flex flex-col md:flex-row justify-between items-center px-6 py-4 bg-white border-b border-gray-200">
        
        <!-- Left Title & Actions -->
        <div class="flex items-center gap-6 w-full md:w-auto">
          <h1 class="text-3xl font-extrabold text-gray-900">{{ 'TASKS.TITLE' | translate }}</h1>

          <!-- Member Filter (Styled) -->
          <div class="relative group">
             <div class="flex items-center h-[50px] bg-white border border-gray-200 rounded-lg shadow-sm hover:border-gray-300 transition-colors">
                <i class="bi bi-folder2-open text-gray-400 text-xs pl-3"></i>
                <select (change)="onProjectFilterChange($event)" class="h-full bg-transparent outline-none cursor-pointer text-xs font-medium text-gray-700 pl-2 pr-8 appearance-none border-none focus:ring-0 w-32">
                  <option value="">{{ 'All Projects' }}</option>
                  <option *ngFor="let proj of projects" [value]="proj">{{ proj }}</option>
                </select>
                <i class="bi bi-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none"></i>
             </div>
          </div>
          <!-- Member Filter (Styled) -->
          <div class="relative group">
             <div class="flex items-center h-[50px] bg-white border border-gray-200 rounded-lg shadow-sm hover:border-gray-300 transition-colors">
                <i class="bi bi-funnel text-gray-400 text-xs pl-3"></i>
                <select (change)="onFilterChange($event)" class="h-full bg-transparent outline-none cursor-pointer text-xs font-medium text-gray-700 pl-2 pr-8 appearance-none border-none focus:ring-0 w-32">
                  <option value="">{{ 'COMMON.ALL_MEMBERS' | translate }}</option>
                  <option *ngFor="let member of members" [value]="member.id">{{ member.taskNickName || member.fullName }}</option>
                </select>
                <i class="bi bi-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none"></i>
             </div>
          </div>      
              <!-- Tag Search -->
          <div class="relative group">
             <div class="flex items-center h-[50px] bg-white border border-gray-200 rounded-lg shadow-sm hover:border-gray-300 transition-colors px-3 w-32">
                <i class="bi bi-tag text-gray-400 text-xs"></i>
                <input 
                  type="text" 
                  [placeholder]="'COMMON.SEARCH_TAGS' | translate" 
                  (input)="onTagSearch($event)"
                  class="w-full bg-transparent outline-none border-none text-xs font-medium text-gray-700 ml-2 placeholder-gray-400 focus:ring-0">
             </div>
          </div>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-4 mt-4 md:mt-0 w-full md:w-auto justify-end">
             

          <!-- View Switcher -->
          <div class="flex bg-gray-100 p-1 rounded-lg">
            <button 
              (click)="setViewMode('kanban')"
              [class.bg-white]="viewMode === 'kanban'"
              [class.shadow-sm]="viewMode === 'kanban'"
              [class.text-blue-600]="viewMode === 'kanban'"
              class="px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <i class="bi bi-kanban"></i> {{ 'TASKS.KANBAN' | translate }}
            </button>
            <button 
              (click)="setViewMode('list')"
              [class.bg-white]="viewMode === 'list'"
              [class.shadow-sm]="viewMode === 'list'"
              [class.text-blue-600]="viewMode === 'list'"
              class="px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <i class="bi bi-list-task"></i> {{ 'TASKS.LIST' | translate }}
            </button>
          </div>

          <a *ngIf="isManager" 
             routerLink="performance" 
             class="hidden md:flex px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-all items-center gap-2 shadow-sm">
            <i class="bi bi-speedometer2"></i> {{ 'TASKS.DASHBOARD' | translate }}
          </a>

         <div class="h-6 w-px bg-gray-200 mx-0 hidden md:block"></div> 

          <button (click)="openNewTaskModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2 font-semibold text-sm active:scale-95">
            <i class="bi bi-plus-lg text-xs"></i> {{ 'TASKS.NEW_TASK' | translate }}
          </button>
        </div>
      </div>

      <!-- Kanban View -->
      <div *ngIf="viewMode === 'kanban'" class="flex flex-grow gap-6 overflow-x-auto p-6" cdkDropListGroup>
        <div *ngFor="let col of columns" class="flex-shrink-0 w-80 flex flex-col max-h-full">
          <!-- Column Header -->
          <div class="mb-3 flex justify-between items-center px-1">
             <div class="flex items-center gap-2">
                <h3 class="font-bold text-gray-700 text-sm tracking-wide">{{ col.name }}</h3>
                <span class="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-[10px] font-bold">{{ col.filteredTasks.length }}</span>
             </div>
             
             <!-- WIP Badge -->
             <div *ngIf="col.wipLimit > 0 || isManager" 
                  (click)="editWipLimit(col)"
                  class="cursor-pointer text-[10px] font-medium border border-gray-200 rounded px-1.5 py-0.5 transition-colors"
                  [class.bg-red-50]="col.filteredTasks.length > col.wipLimit && col.wipLimit > 0"
                  [class.text-red-600]="col.filteredTasks.length > col.wipLimit && col.wipLimit > 0"
                  [class.border-red-200]="col.filteredTasks.length > col.wipLimit && col.wipLimit > 0"
                  [class.bg-gray-50]="col.filteredTasks.length <= col.wipLimit"
                  [class.text-gray-400]="col.filteredTasks.length <= col.wipLimit"
                  [title]="col.wipLimit > 0 ? 'WIP Limit: ' + col.wipLimit : 'Set WIP Limit'">
               {{ col.wipLimit > 0 ? 'WIP ' + col.wipLimit : '+WIP' }}
             </div>
          </div>
          
          <!-- Drop Zone -->
          <div cdkDropList 
               [cdkDropListData]="col.filteredTasks" 
               class="task-list flex-grow min-h-[150px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent rounded-lg"
               [class.bg-gray-100]="col.filteredTasks.length === 0"
               [class.border-2]="col.filteredTasks.length === 0"
               [class.border-dashed]="col.filteredTasks.length === 0"
               [class.border-gray-200]="col.filteredTasks.length === 0"
               (cdkDropListDropped)="drop($event, col.id)">
            
            <div *ngFor="let task of col.filteredTasks" class="task-card-wrapper mb-3" cdkDrag [cdkDragData]="task">
              <div class="cdk-drag-placeholder opacity-0"></div>
              <app-task-card 
                [task]="task" 
                (click)="openDetail(task)"
                class="transform transition-transform active:scale-[0.98]">
              </app-task-card>
            </div>

            <!-- Empty State Placeholder -->
            <div *ngIf="col.filteredTasks.length === 0" class="h-full flex items-center justify-center text-gray-400 text-xs italic pointer-events-none">
                {{ 'TASKS.NO_TASKS' | translate }}
            </div>

          </div>
        </div>
      </div>

      <!-- List View -->
      <div *ngIf="viewMode === 'list'" class="flex-grow p-6 overflow-hidden">
        <div class="h-full overflow-auto bg-white rounded-xl border border-gray-200 shadow-sm">
          <table class="w-full text-left border-collapse">
            <thead class="sticky top-0 bg-gray-50">
              <tr class="text-gray-500 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4 border-b">{{ 'COMMON.TASK' | translate }}</th>
                <th class="px-6 py-4 border-b">{{ 'COMMON.STATUS' | translate }}</th>
                <th class="px-6 py-4 border-b">{{ 'TASKS.DETAIL.ASSIGNEE' | translate }}</th>
                <th class="px-6 py-4 border-b">{{ 'TASKS.DETAIL.SIZE' | translate }}</th>
                <th class="px-6 py-4 border-b">{{ 'TASKS.DETAIL.DUE_DATE' | translate }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr *ngFor="let task of allTasks" 
                  (click)="openDetail(task)"
                  class="hover:bg-blue-50/30 cursor-pointer transition-colors group">
                <td class="px-6 py-4">
                  <div class="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                    {{ task.objective }}
                  </div>
                  <div class="flex gap-1 mt-1" *ngIf="task.tags?.length">
                    <span *ngFor="let tag of task.tags" class="text-[10px] text-gray-500 border border-gray-200 px-1.5 rounded-sm bg-gray-50">{{ tag }}</span>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                    {{ task.column?.name }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <div class="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-[10px] font-bold">
                      {{ (task.owner?.taskNickName || task.owner?.fullName || '?').charAt(0) }}
                    </div>
                    <span class="text-sm text-gray-600">
                      {{ task.owner?.taskNickName || task.owner?.fullName || 'Unassigned' }}
                    </span>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="text-xs font-medium px-2 py-0.5 rounded border border-gray-200 bg-gray-50 text-gray-500">{{ getSizeLabel(task.size) }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm" [class.text-red-500]="isDelayed(task)" [class.font-semibold]="isDelayed(task)">
                    {{ task.targetDate ? (task.targetDate | date:'MMM d') : '-' }}
                  </div>
                </td>
              </tr>
              <tr *ngIf="allTasks.length === 0">
                <td colspan="5" class="px-6 py-12 text-center text-gray-400 italic">
                  {{ 'TASKS.NO_TASKS_FOUND' | translate }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <app-task-modal #taskModal (taskCreated)="loadTasks()"></app-task-modal>
      <app-task-detail #taskDetail (taskUpdated)="loadTasks()"></app-task-detail>
    </div>
  `
})
export class BoardComponent implements OnInit {
  @ViewChild('taskModal') taskModal!: TaskModalComponent;
  @ViewChild('taskDetail') taskDetail!: TaskDetailComponent;

  columns: BoardColumn[] = [];
  members: TeamMember[] = [];
  projects: string[] = []; // List of available projects
  selectedMemberId: number | null = null;
  selectedProjectName: string = '';
  tagSearchQuery: string = '';
  currentBoardId: number | null = null;
  viewMode: 'kanban' | 'list' = 'kanban';

  constructor(
    private taskService: TaskService,
    private teamService: TeamService,
    private projectService: ProjectService
  ) { }

  ngOnInit() {
    this.loadMembers();
    this.loadProjects();
    this.loadBoards();
  }

  loadMembers() {
    this.teamService.getCompanyMembers().subscribe(members => {
      this.members = members;
    });
  }

  loadProjects() {
    // Load only projects that are marked for task board visibility
    this.projectService.getTaskBoardProjects().subscribe(res => {
      this.projects = res.map(p => p.name);
    });
  }

  onProjectFilterChange(event: any) {
    this.selectedProjectName = event.target.value || '';
    this.applyFilter();
  }

  onFilterChange(event: any) {
    const val = event.target.value;
    this.selectedMemberId = val ? Number(val) : null;
    this.applyFilter();
  }

  onTagSearch(event: any) {
    this.tagSearchQuery = (event.target.value || '').toLowerCase();
    this.applyFilter();
  }

  applyFilter() {
    this.columns.forEach(col => {
      let tasks = col.tasks;

      // 1. Member Filter
      if (this.selectedMemberId !== null) {
        tasks = tasks.filter(t => t.ownerId === this.selectedMemberId);
      }

      // 2. Tag Filter
      if (this.tagSearchQuery) {
        tasks = tasks.filter(t =>
          t.tags?.some(tag => tag.toLowerCase().includes(this.tagSearchQuery))
        );
      }

      // 3. Project Filter
      if (this.selectedProjectName) {
        tasks = tasks.filter(t => t.projectName === this.selectedProjectName);
      }

      col.filteredTasks = tasks;
    });
  }

  setViewMode(mode: 'kanban' | 'list') {
    this.viewMode = mode;
  }

  get allTasks(): TaskItem[] {
    const all: TaskItem[] = [];
    this.columns.forEach(c => all.push(...c.filteredTasks));
    return all;
  }

  getSizeLabel(size: number): string {
    switch (size) {
      case 1: return 'S';
      case 2: return 'M';
      case 3: return 'L';
      default: return '-';
    }
  }

  getStatusClass(task: TaskItem): string {
    const systemType = task.column?.systemType;
    switch (systemType) {
      case 1: // Backlog
        return 'bg-gray-100 text-gray-700';
      case 3: // InProgress
        return 'bg-blue-100 text-blue-700';
      case 4: // Blocked
        return 'bg-red-100 text-red-700';
      case 5: // Review
        return 'bg-purple-100 text-purple-700';
      case 6: // Done
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  }

  isDelayed(task: TaskItem): boolean {
    if (!task.targetDate) return false;
    if (task.column?.systemType === 6) return false;
    const target = new Date(task.targetDate);
    target.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return target < today;
  }

  get isManager(): boolean {
    return true;
  }

  loadBoards() {
    const orderMap: { [key: number]: number } = {
      1: 1, // Backlog
      3: 2, // In Progress
      5: 3, // Review
      6: 4, // Done
      4: 5  // Blocked
    };

    this.taskService.getBoards().subscribe(boards => {
      if (boards && boards.length > 0) {
        const board = boards[0];
        this.currentBoardId = board.id;

        if (board.columns && board.columns.length > 0) {
          this.columns = board.columns
            .filter((c: any) => c.systemType !== 2) // Ignore Ready
            .sort((a: any, b: any) => (orderMap[a.systemType] || 99) - (orderMap[b.systemType] || 99))
            .map((c: any) => ({
              id: c.id,
              name: c.name,
              wipLimit: c.wipLimit,
              systemType: c.systemType,
              tasks: [],
              filteredTasks: []
            }));
        }

        this.loadTasks(this.currentBoardId);
      }
    });
  }

  loadTasks(boardId: number | null = null) {
    const id = boardId || this.currentBoardId;
    if (!id) return;

    this.taskService.getTasksByBoard(id).subscribe(tasks => {
      this.columns.forEach(c => {
        c.tasks = [];
        c.filteredTasks = [];
      });

      tasks.forEach(t => {
        const col = this.columns.find(c => c.id === t.columnId);
        if (col) col.tasks.push(t);
      });

      this.applyFilter();
    });
  }

  openDetail(task: TaskItem) {
    this.taskDetail.open(task.id);
  }

  openNewTaskModal() {
    if (!this.currentBoardId) return;
    const backlog = this.columns.find(c => c.name === 'Backlog') || this.columns[0];
    if (backlog) {
      this.taskModal.open(this.currentBoardId, backlog.id, this.selectedProjectName);
    }
  }

  drop(event: CdkDragDrop<TaskItem[]>, targetColumnId: number) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      this.updateTaskOrder(event.container.data, event.currentIndex, targetColumnId);
    } else {
      const task = event.item.data as TaskItem;
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      // Calculate new order
      const newOrder = this.calculateNewOrder(event.container.data, event.currentIndex);

      this.taskService.moveTask(task.id, targetColumnId, undefined, newOrder).subscribe({
        next: (updatedTask) => {
          // Update the master task list so filtering stays correct
          // Find the task in the columns.tasks array
          this.columns.forEach(c => {
            const idx = c.tasks.findIndex(t => t.id === task.id);
            if (idx !== -1) {
              c.tasks.splice(idx, 1);
            }
          });
          const targetCol = this.columns.find(c => c.id === targetColumnId);
          if (targetCol) {
            // Instead of pushing to end, we should ideally insert it locally or reload
            // But since we are using filteredTasks for view, just pushing to master 'tasks' is fine for data consistency
            // However, to keep master list sorted, we can push and sort
            targetCol.tasks.push(updatedTask);
            targetCol.tasks.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
          }
          Object.assign(task, updatedTask);
          task.orderIndex = newOrder; // Ensure local update
        },
        error: (err) => {
          transferArrayItem(
            event.container.data,
            event.previousContainer.data,
            event.currentIndex,
            event.previousIndex,
          );
          // Backend returns { message: "..." } for some errors, or just string
          const msg = err.error?.message || (typeof err.error === 'string' ? err.error : err.message);
          alert('Cannot move task: ' + msg);
        }
      });
    }
  }

  calculateNewOrder(tasks: TaskItem[], index: number): number {
    const prev = tasks[index - 1];
    const next = tasks[index + 1];

    const prevOrder = prev?.orderIndex ?? 0;
    // If no next item, add 1000 to prev
    const nextOrder = next?.orderIndex ?? (prevOrder + 10000); // Large gap for end

    // If inserted at start (index 0)
    if (index === 0) {
      return next ? (next.orderIndex || 0) / 2 : 10000;
    }

    return (prevOrder + nextOrder) / 2;
  }

  updateTaskOrder(tasks: TaskItem[], index: number, columnId: number) {
    const task = tasks[index];
    const newOrder = this.calculateNewOrder(tasks, index);
    // We reuse moveTask for reordering in same column
    this.taskService.moveTask(task.id, columnId, undefined, newOrder).subscribe(updated => {
      task.orderIndex = newOrder;
    });
  }

  editWipLimit(col: BoardColumn) {
    if (!this.isManager) return;

    const newLimitText = prompt(`Update WIP Limit for ${col.name}:`, col.wipLimit.toString());
    if (newLimitText === null) return;

    const newLimit = parseInt(newLimitText, 10);
    if (isNaN(newLimit) || newLimit < 0) {
      alert('Please enter a valid number (0 for unlimited).');
      return;
    }

    this.taskService.updateColumnWipLimit(col.id, newLimit).subscribe(() => {
      col.wipLimit = newLimit;
    });
  }
}
