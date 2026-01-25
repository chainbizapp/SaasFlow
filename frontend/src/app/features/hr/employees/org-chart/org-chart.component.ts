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
    <div class="org-chart-container" #container>
      <header class="page-header">
        <div>
          <h1>Organization Chart</h1>
          <p>Visual representation of company structure</p>
        </div>
        <div class="controls">
          <button (click)="toggleEmployees()">
            {{ showEmployees() ? '👤 Hide Employees' : '👥 Show Employees' }}
          </button>
          <button (click)="expandAll()">Expand All</button>
          <button (click)="collapseAll()">Collapse All</button>
          <div class="zoom-controls">
            <button (click)="zoomOut()" title="Zoom Out">−</button>
            <span>{{ (zoomLevel() * 100).toFixed(0) }}%</span>
            <button (click)="zoomIn()" title="Zoom In">+</button>
            <button (click)="resetZoom()" title="Reset">↺</button>
          </div>
        </div>
      </header>

      @if (loading()) {
        <div class="loading">Loading organization structure...</div>
      } @else if (!tree().length) {
        <div class="empty-state">
          <p>No departments found. Create departments to see the organization chart.</p>
          <a routerLink="/app/hr/departments" class="btn-primary">Manage Departments</a>
        </div>
      } @else {
        <div class="chart-viewport" 
             [style.transform]="'scale(' + zoomLevel() + ')'"
             [style.transform-origin]="'top center'">
          <div class="tree-container">
            @for (node of tree(); track node.id) {
              <ng-container *ngTemplateOutlet="treeNode; context: { $implicit: node, level: 0 }"></ng-container>
            }
          </div>
        </div>
      }

      <!-- Tree Node Template -->
      <ng-template #treeNode let-node let-level="level">
        <div class="tree-node" [style.--level]="level">
          <div class="node-card" 
               [class.expanded]="expandedNodes().has(node.id)"
               (click)="toggleNode(node.id)">
            <div class="node-header">
              <span class="dept-icon">🏢</span>
              <div class="dept-info">
                <span class="dept-name">{{ node.name }}</span>
                @if (node.code) {
                  <span class="dept-code">{{ node.code }}</span>
                }
              </div>
              <div class="node-actions">
                <span class="employee-count" title="Employees">
                  👥 {{ node.employeeCount }}
                </span>
                @if (node.children?.length) {
                  <span class="expand-icon">
                    {{ expandedNodes().has(node.id) ? '▼' : '▶' }}
                  </span>
                }
              </div>
            </div>

            <!-- Employees List -->
            @if (showEmployees() && node.employees?.length && expandedNodes().has(node.id)) {
              <div class="employees-list">
                @for (emp of node.employees; track emp.id) {
                  <div class="employee-item" (click)="selectEmployee(emp, $event)">
                    <div class="emp-avatar" [style.background-color]="getAvatarColor(emp.fullName)">
                      {{ getInitials(emp.fullName) }}
                    </div>
                    <div class="emp-info">
                      <span class="emp-name">{{ emp.fullName }}</span>
                      <span class="emp-title">{{ emp.jobTitle || 'No title' }}</span>
                    </div>
                    <span class="emp-code">{{ emp.employeeCode }}</span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Children -->
          @if (node.children?.length && expandedNodes().has(node.id)) {
            <div class="children-container">
              @for (child of node.children; track child.id) {
                <ng-container *ngTemplateOutlet="treeNode; context: { $implicit: child, level: level + 1 }"></ng-container>
              }
            </div>
          }
        </div>
      </ng-template>

      <!-- Employee Quick View Popup -->
      @if (selectedEmployee()) {
        <div class="popup-overlay" (click)="closePopup()">
          <div class="employee-popup" (click)="$event.stopPropagation()">
            <button class="popup-close" (click)="closePopup()">✕</button>
            <div class="popup-avatar" [style.background-color]="getAvatarColor(selectedEmployee()!.fullName)">
              {{ getInitials(selectedEmployee()!.fullName) }}
            </div>
            <h3>{{ selectedEmployee()!.fullName }}</h3>
            <p class="popup-title">{{ selectedEmployee()!.jobTitle || 'No title' }}</p>
            <div class="popup-details">
              <div class="detail-row">
                <span class="detail-label">Employee ID</span>
                <span class="detail-value">{{ selectedEmployee()!.employeeCode }}</span>
              </div>
              @if (selectedEmployee()!.email) {
                <div class="detail-row">
                  <span class="detail-label">Email</span>
                  <span class="detail-value">{{ selectedEmployee()!.email }}</span>
                </div>
              }
              <div class="detail-row">
                <span class="detail-label">Status</span>
                <span class="detail-value status-badge" [class]="selectedEmployee()!.status.toLowerCase()">
                  {{ selectedEmployee()!.status }}
                </span>
              </div>
            </div>
            <a [routerLink]="['/app/hr/employees', selectedEmployee()!.id]" 
               class="btn-primary popup-action">
              View Full Profile →
            </a>
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    .org-chart-container {
      padding: 24px;
      min-height: 100vh;
      background: #f8fafc;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .page-header h1 {
      margin: 0;
      font-size: 28px;
      color: #1e293b;
    }

    .page-header p {
      margin: 4px 0 0;
      color: #64748b;
    }

    .controls {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }

    .controls button {
      padding: 10px 16px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      color: #475569;
      transition: all 0.2s;
    }

    .controls button:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
    }

    .zoom-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px;
      background: white;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }

    .zoom-controls button {
      width: 32px;
      height: 32px;
      padding: 0;
      border: none;
      border-radius: 6px;
    }

    .zoom-controls span {
      min-width: 50px;
      text-align: center;
      font-size: 13px;
      color: #64748b;
    }

    .chart-viewport {
      padding: 32px;
      transition: transform 0.2s ease;
    }

    .tree-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: fit-content;
      margin: 0 auto;
    }

    .tree-node {
      position: relative;
    }

    .node-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s;
      min-width: 280px;
    }

    .node-card:hover {
      box-shadow: 0 4px 16px rgba(99, 102, 241, 0.15);
      transform: translateY(-2px);
    }

    .node-card.expanded {
      border: 2px solid #6366f1;
    }

    .node-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
    }

    .dept-icon {
      font-size: 24px;
    }

    .dept-info {
      flex: 1;
    }

    .dept-name {
      display: block;
      font-weight: 600;
      color: #1e293b;
      font-size: 15px;
    }

    .dept-code {
      font-size: 12px;
      color: #64748b;
      font-family: monospace;
    }

    .node-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .employee-count {
      font-size: 13px;
      color: #64748b;
      background: #f1f5f9;
      padding: 4px 8px;
      border-radius: 6px;
    }

    .expand-icon {
      font-size: 12px;
      color: #94a3b8;
    }

    .employees-list {
      border-top: 1px solid #f1f5f9;
      max-height: 300px;
      overflow-y: auto;
    }

    .employee-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      cursor: pointer;
      transition: background 0.2s;
    }

    .employee-item:hover {
      background: #f8fafc;
    }

    .emp-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 13px;
    }

    .emp-info {
      flex: 1;
    }

    .emp-name {
      display: block;
      font-weight: 500;
      color: #1e293b;
      font-size: 14px;
    }

    .emp-title {
      font-size: 12px;
      color: #64748b;
    }

    .emp-code {
      font-size: 11px;
      color: #94a3b8;
      font-family: monospace;
    }

    .children-container {
      margin-left: 40px;
      margin-top: 16px;
      padding-left: 20px;
      border-left: 2px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .employee-popup {
      background: white;
      border-radius: 20px;
      padding: 32px;
      width: 100%;
      max-width: 360px;
      text-align: center;
      position: relative;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .popup-close {
      position: absolute;
      top: 16px;
      right: 16px;
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      color: #94a3b8;
    }

    .popup-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      margin: 0 auto 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 28px;
    }

    .employee-popup h3 {
      margin: 0;
      font-size: 22px;
      color: #1e293b;
    }

    .popup-title {
      color: #64748b;
      margin: 4px 0 20px;
    }

    .popup-details {
      text-align: left;
      margin-bottom: 24px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #f1f5f9;
    }

    .detail-label {
      color: #64748b;
      font-size: 13px;
    }

    .detail-value {
      font-weight: 500;
      color: #1e293b;
    }

    .status-badge {
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
    }

    .status-badge.active { background: #dcfce7; color: #166534; }
    .status-badge.inactive { background: #fee2e2; color: #991b1b; }

    .popup-action {
      display: inline-block;
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      text-decoration: none;
      border-radius: 10px;
      font-weight: 600;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 80px 24px;
      color: #64748b;
    }

    .empty-state .btn-primary {
      display: inline-block;
      margin-top: 16px;
      padding: 12px 24px;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      text-decoration: none;
      border-radius: 8px;
    }

    @media (max-width: 768px) {
      .controls {
        width: 100%;
        justify-content: center;
      }

      .children-container {
        margin-left: 20px;
        padding-left: 12px;
      }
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
}
