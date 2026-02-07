import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DepartmentService, OrgTreeNode } from '../../../../core/services/department.service';
import { EmployeeSummary } from '../../../../core/services/employee.service';

@Component({
  selector: 'app-org-chart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="h-full flex flex-col bg-gray-50/50">
      
      <!-- Top Bar / Header -->
      <div class="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 flex-shrink-0 z-20">
        <div>
           <h1 class="text-xl font-bold text-gray-900 tracking-tight leading-none">Organization Chart</h1>
           <p class="text-xs text-gray-500 mt-1">Visual representation of company structure</p>
        </div>
        
        <div class="flex items-center gap-2">
            <button (click)="toggleEmployees()" class="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 shadow-sm transition-all flex items-center gap-2">
               {{ showEmployees() ? '👤 Hide Employees' : '👥 Show Employees' }}
            </button>
            
            <div class="h-6 w-px bg-gray-200 mx-2"></div>

            <button (click)="expandAll()" class="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 shadow-sm">
               Expand All
            </button>
            <button (click)="collapseAll()" class="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 shadow-sm">
               Collapse All
            </button>
            
            <div class="h-6 w-px bg-gray-200 mx-2"></div>

            <div class="flex items-center gap-1 bg-gray-100 p-1 rounded-lg border border-gray-200">
               <button (click)="zoomOut()" class="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 text-base font-bold" title="Zoom Out">−</button>
               <span class="text-xs font-mono text-gray-500 w-12 text-center select-none">{{ (zoomLevel() * 100).toFixed(0) }}%</span>
               <button (click)="zoomIn()" class="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 text-base font-bold" title="Zoom In">+</button>
               <button (click)="resetZoom()" class="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50" title="Reset">
                  <i class="bi bi-arrow-counterclockwise text-xs"></i>
               </button>
            </div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="flex-grow overflow-auto p-8 relative cursor-grab active:cursor-grabbing bg-dots-pattern" (mousedown)="startDrag($event)">
         
         @if (loading()) {
            <div class="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-30">
               <div class="flex flex-col items-center">
                  <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                  <p class="mt-4 text-sm font-medium text-gray-500">Loading structure...</p>
               </div>
            </div>
         } @else if (!tree().length) {
            <div class="flex flex-col items-center justify-center h-full text-center">
               <div class="bg-blue-50 p-6 rounded-full mb-4">
                  <i class="bi bi-diagram-3 text-4xl text-blue-500"></i>
               </div>
               <h3 class="text-lg font-semibold text-gray-900">No Structure Found</h3>
               <p class="text-gray-500 max-w-sm mt-2 mb-6">Start by creating departments to build your organization chart.</p>
               <a routerLink="/app/hr/departments" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-sm">
                  Manage Departments
               </a>
            </div>
         } @else {
            <div class="min-w-fit min-h-fit mx-auto transition-transform duration-200 ease-out origin-top"
                 [style.transform]="'scale(' + zoomLevel() + ')'">
                 
                 <div class="flex flex-col gap-8 pb-20">
                    @for (node of tree(); track node.id) {
                       <ng-container *ngTemplateOutlet="treeNode; context: { $implicit: node, level: 0 }"></ng-container>
                    }
                 </div>
            </div>
         }
      </div>

      <!-- Node Template -->
      <ng-template #treeNode let-node let-level="level">
         <div class="flex flex-col items-start relative pl-8 group/line">
            <!-- Connector Line Vertical -->
            <div class="absolute left-0 top-0 bottom-0 w-px bg-gray-300" 
                 *ngIf="level > 0"></div>
            
            <!-- Connector Line Horizontal -->
            <div class="absolute left-0 top-8 w-8 h-px bg-gray-300" 
                 *ngIf="level > 0"></div>

            <div class="relative z-10 w-full max-w-sm">
               <div class="bg-white rounded-xl shadow-sm border border-gray-200 transition-all hover:shadow-md hover:border-blue-300 overflow-hidden"
                    [class.ring-2]="expandedNodes().has(node.id)"
                    [class.ring-blue-100]="expandedNodes().has(node.id)"
                    (click)="toggleNode(node.id)">
                  
                  <!-- Node Header -->
                  <div class="p-4 flex items-center cursor-pointer select-none">
                     <div class="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mr-3 flex-shrink-0">
                        <i class="bi bi-building text-lg"></i>
                     </div>
                     
                     <div class="flex-1 min-w-0">
                        <h4 class="font-semibold text-gray-900 truncate" title="{{ node.name }}">{{ node.name }}</h4>
                        @if (node.code) {
                           <span class="text-xs font-mono text-gray-400">{{ node.code }}</span>
                        }
                     </div>

                     <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-bold" title="Total Employees">
                           👤 {{ node.employeeCount }}
                        </span>
                        @if (node.children?.length) {
                           <i class="bi text-gray-400" [class.bi-chevron-down]="expandedNodes().has(node.id)" [class.bi-chevron-right]="!expandedNodes().has(node.id)"></i>
                        }
                     </div>
                  </div>

                  <!-- Employee List -->
                  @if (showEmployees() && node.employees?.length && expandedNodes().has(node.id)) {
                     <div class="border-t border-gray-100 bg-gray-50/50 max-h-60 overflow-y-auto">
                        @for (emp of node.employees; track emp.id) {
                           <div class="p-2 flex items-center gap-3 hover:bg-blue-50 cursor-pointer transition-colors border-b border-gray-100 last:border-0"
                                (click)="selectEmployee(emp, $event)">
                              <div class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                   [style.background-color]="getAvatarColor(emp.fullName)">
                                 {{ getInitials(emp.fullName) }}
                              </div>
                              <div class="flex-1 min-w-0">
                                 <p class="text-xs font-medium text-gray-900 truncate">{{ emp.fullName }}</p>
                                 <p class="text-[10px] text-gray-500 truncate">{{ emp.jobTitle || 'No title' }}</p>
                              </div>
                           </div>
                        }
                     </div>
                  }
               </div>

               <!-- Children Container -->
               @if (node.children?.length && expandedNodes().has(node.id)) {
                  <div class="mt-4 ml-4">
                     @for (child of node.children; track child.id) {
                        <ng-container *ngTemplateOutlet="treeNode; context: { $implicit: child, level: level + 1 }"></ng-container>
                     }
                  </div>
               }
            </div>
         </div>
      </ng-template>

      <!-- Employee Popup Detail -->
      @if (selectedEmployee()) {
         <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm" (click)="closePopup()">
            <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden transform transition-all scale-100" (click)="$event.stopPropagation()">
               
               <!-- Popup Header -->
               <div class="relative h-24 bg-gradient-to-r from-blue-500 to-indigo-600">
                  <button (click)="closePopup()" class="absolute top-3 right-3 text-white/80 hover:text-white bg-white/20 hover:bg-white/30 rounded-full p-1 transition-colors">
                     <i class="bi bi-x text-lg"></i>
                  </button>
               </div>

               <!-- Popup Body -->
               <div class="px-6 pb-6 -mt-12 text-center">
                  <div class="h-24 w-24 rounded-full border-4 border-white shadow-md mx-auto flex items-center justify-center text-3xl font-bold text-white mb-3"
                       [style.background-color]="getAvatarColor(selectedEmployee()!.fullName)"
                       [style.background-image]="selectedEmployee()!.profilePhotoUrl ? 'url(' + selectedEmployee()!.profilePhotoUrl + ')' : 'none'"
                       style="background-size: cover; background-position: center;">
                       @if (!selectedEmployee()!.profilePhotoUrl) {
                          {{ getInitials(selectedEmployee()!.fullName) }}
                       }
                  </div>
                  
                  <h2 class="text-xl font-bold text-gray-900">{{ selectedEmployee()!.fullName }}</h2>
                  <p class="text-sm text-gray-500 font-medium mb-4">{{ selectedEmployee()!.jobTitle || 'No title' }}</p>

                  <div class="space-y-3 text-left bg-gray-50 p-4 rounded-xl border border-gray-100">
                     <div class="flex justify-between items-center text-sm">
                        <span class="text-gray-500">Employee ID</span>
                        <span class="font-mono text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">{{ selectedEmployee()!.employeeCode }}</span>
                     </div>
                     <div class="flex justify-between items-center text-sm">
                        <span class="text-gray-500">Department</span>
                        <span class="text-gray-900 font-medium">{{ selectedEmployee()!.department || '-' }}</span>
                     </div>
                     <div class="flex justify-between items-center text-sm">
                        <span class="text-gray-500">Status</span>
                        <span class="px-2 py-0.5 rounded textxs font-semibold"
                           [class.bg-green-100]="selectedEmployee()!.status === 'Active'"
                           [class.text-green-700]="selectedEmployee()!.status === 'Active'"
                           [class.bg-gray-100]="selectedEmployee()!.status !== 'Active'"
                           [class.text-gray-700]="selectedEmployee()!.status !== 'Active'">
                           {{ selectedEmployee()!.status }}
                        </span>
                     </div>
                     @if (selectedEmployee()!.email) {
                        <div class="flex justify-between items-center text-sm">
                           <span class="text-gray-500">Email</span>
                           <a href="mailto:{{selectedEmployee()!.email}}" class="text-blue-600 hover:underline truncate max-w-[180px]">{{ selectedEmployee()!.email }}</a>
                        </div>
                     }
                  </div>

                  <div class="mt-6">
                     <a [routerLink]="['/app/hr/employees', selectedEmployee()!.id]" 
                        class="block w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-all active:scale-95">
                        View Full Profile
                     </a>
                  </div>
               </div>

            </div>
         </div>
      }
    </div>
  `,
  styles: [`
    .bg-dots-pattern {
      background-image: radial-gradient(#e2e8f0 1px, transparent 1px);
      background-size: 20px 20px;
    }
  `]
})
export class OrgChartComponent implements OnInit {
  private readonly departmentService = inject(DepartmentService);

  tree = signal<OrgTreeNode[]>([]);
  loading = signal(true);
  showEmployees = signal(true);
  expandedNodes = signal<Set<number>>(new Set());
  zoomLevel = signal(1);
  selectedEmployee = signal<EmployeeSummary | null>(null);

  // Dragging
  isDragging = false;
  startX = 0;
  startY = 0;
  scrollLeft = 0;
  scrollTop = 0;

  ngOnInit(): void {
    this.loadTree();
  }

  loadTree(): void {
    this.loading.set(true);
    this.departmentService.getOrgTree(true).subscribe({
      next: (tree) => {
        this.tree.set(tree);
        // Auto-expand first two levels
        const toExpand = new Set<number>();
        tree.forEach(node => {
          toExpand.add(node.id);
          node.children?.forEach(child => toExpand.add(child.id));
        });
        this.expandedNodes.set(toExpand);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  toggleNode(id: number): void {
    const expanded = new Set(this.expandedNodes());
    if (expanded.has(id)) {
      expanded.delete(id);
    } else {
      expanded.add(id);
    }
    this.expandedNodes.set(expanded);
  }

  expandAll(): void {
    const allIds = new Set<number>();
    const collect = (nodes: OrgTreeNode[]) => {
      nodes.forEach(node => {
        allIds.add(node.id);
        if (node.children) collect(node.children);
      });
    };
    collect(this.tree());
    this.expandedNodes.set(allIds);
  }

  collapseAll(): void {
    this.expandedNodes.set(new Set());
  }

  toggleEmployees(): void {
    this.showEmployees.set(!this.showEmployees());
  }

  zoomIn(): void {
    if (this.zoomLevel() < 1.5) {
      this.zoomLevel.set(Math.round((this.zoomLevel() + 0.1) * 10) / 10);
    }
  }

  zoomOut(): void {
    if (this.zoomLevel() > 0.5) {
      this.zoomLevel.set(Math.round((this.zoomLevel() - 0.1) * 10) / 10);
    }
  }

  resetZoom(): void {
    this.zoomLevel.set(1);
  }

  selectEmployee(emp: EmployeeSummary, event: Event): void {
    event.stopPropagation();
    this.selectedEmployee.set(emp);
  }

  closePopup(): void {
    this.selectedEmployee.set(null);
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  getAvatarColor(name: string): string {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }

  // Mouse Drag Scaling Support (Basic)
  startDrag(event: MouseEvent): void {
    // Only drag if not clicking buttons or cards
    /* Simple implementation for panning */
    // Real implementation would need to bind mousemove window listeners.
    // For now, native scrollbars are enough with overflow-auto.
  }
}
