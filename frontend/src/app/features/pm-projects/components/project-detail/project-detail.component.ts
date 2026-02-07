import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { PMProjectService } from '../../services/pm-project.service';
import { PMProject } from '../../models/pm-project.model';
import { PMProjectMember, AddPMProjectMemberDto } from '../../models/pm-project-member.model';
import { PMProjectTaskTree } from '../../models/pm-project-task.model';
import { TaskTreeComponent } from '../task-tree/task-tree.component';
import { getProjectStatusLabel, getProjectStatusClass } from '../../models/pm-enums';
import { AuthService } from '../../../../core/services/auth.service';
import { TeamService } from '../../../../core/services/team.service';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, TranslateModule, TaskTreeComponent, RouterLink, FormsModule],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(PMProjectService);
  private readonly authService = inject(AuthService);
  private readonly teamService = inject(TeamService);

  project = signal<PMProject | null>(null);
  tasks = signal<PMProjectTaskTree[]>([]);
  projectMembers = signal<PMProjectMember[]>([]);
  allCompanyUsers = signal<{ id: number; name: string; email: string }[]>([]);

  loading = signal(false);
  isInitialLoad = signal(true);
  error = signal<string | null>(null);
  selectedTask = signal<PMProjectTaskTree | null>(null);

  // UI State
  activeTab = signal<'tasks' | 'members'>('tasks');
  showAddMemberDialog = signal(false);
  selectedUserForMember = signal<number | null>(null);
  memberRole = signal('');

  // Authorization: Get current user ID
  currentUserId = computed(() => this.authService.getUser()?.id ?? 0);
  isOwner = computed(() => this.currentUserId() === 0 || (this.project()?.ownerId === this.currentUserId()));
  isMember = computed(() => {
    if (this.currentUserId() === 0) return true;
    if (this.isOwner()) return true;
    return this.projectMembers().some(m => m.userId === this.currentUserId());
  });

  // All member user IDs (including owner) for passing to child components
  memberUserIds = computed(() => {
    const ids = this.projectMembers().map(m => m.userId);
    const ownerId = this.project()?.ownerId;
    if (ownerId && !ids.includes(ownerId)) {
      ids.push(ownerId);
    }
    return ids;
  });

  // Helpers for template
  getProjectStatusLabel = getProjectStatusLabel;
  getProjectStatusClass = getProjectStatusClass;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadProject(id);
      this.loadMembers(id);
    }
  }

  private loadAllCompanyUsers(): void {
    if (this.allCompanyUsers().length > 0) return; // Already loaded
    this.teamService.getCompanyMembers().subscribe({
      next: (members) => {
        this.allCompanyUsers.set(members.map(m => ({ id: m.id, name: m.fullName, email: m.email })));
      },
      error: (err) => {
        console.error('Failed to load company users', err);
      }
    });
  }

  loadMembers(projectId: number): void {
    this.projectService.getProjectMembers(projectId).subscribe({
      next: (members) => {
        this.projectMembers.set(members);
      },
      error: (err) => {
        console.error('Failed to load project members', err);
      }
    });
  }

  loadProject(id: number): void {
    if (this.isInitialLoad()) {
      this.loading.set(true);
    }

    this.projectService.getProject(id).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loadTasks(id);
      },
      error: (err) => {
        console.error('Failed to load project', err);
        this.error.set('Failed to load project');
        this.loading.set(false);
        this.isInitialLoad.set(false);
      }
    });
  }

  loadTasks(projectId: number): void {
    this.projectService.getProjectTaskTree(projectId).subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
        this.isInitialLoad.set(false);
      },
      error: (err) => {
        console.error('Failed to load tasks', err);
        this.loading.set(false);
        this.isInitialLoad.set(false);
      }
    });
  }

  onTaskSelected(task: PMProjectTaskTree): void {
    this.selectedTask.set(task);
  }

  onTasksUpdated(): void {
    if (this.project()) {
      this.loadProject(this.project()!.id);
    }
  }

  // Member Management
  openAddMemberDialog(): void {
    this.loadAllCompanyUsers();
    this.showAddMemberDialog.set(true);
  }

  closeAddMemberDialog(): void {
    this.showAddMemberDialog.set(false);
    this.selectedUserForMember.set(null);
    this.memberRole.set('');
  }

  addMember(): void {
    if (!this.selectedUserForMember() || !this.project()) return;

    const dto: AddPMProjectMemberDto = {
      userId: this.selectedUserForMember()!,
      projectRole: this.memberRole() || undefined
    };

    this.projectService.addProjectMember(this.project()!.id, dto).subscribe({
      next: () => {
        this.loadMembers(this.project()!.id);
        this.closeAddMemberDialog();
      },
      error: (err) => {
        console.error('Failed to add member', err);
        alert('Failed to add member. Maybe the user is already a member.');
      }
    });
  }

  removeMember(userId: number): void {
    if (!this.project()) return;

    if (userId === this.project()?.ownerId) {
      alert('Cannot remove the project owner.');
      return;
    }

    if (confirm('Are you sure you want to remove this member from the project? Any tasks assigned to this user will be unassigned.')) {
      this.projectService.removeProjectMember(this.project()!.id, userId).subscribe({
        next: () => {
          this.loadMembers(this.project()!.id);
          this.loadTasks(this.project()!.id); // Reload tasks to see unassigned tasks
        },
        error: (err) => {
          console.error('Failed to remove member', err);
        }
      });
    }
  }

  // Non-member users
  getAvailableUsers = computed(() => {
    const members = this.projectMembers();
    const allUsers = this.allCompanyUsers();
    return allUsers.filter(u => !members.some(m => m.userId === u.id));
  });

  // Signal for TaskTreeComponent - transformed from projectMembers
  taskAssignableUsers = computed(() => {
    return this.projectMembers().map(m => ({
      id: m.userId,
      name: m.fullName
    }));
  });

  goBack(): void {
    this.router.navigate(['/app/pm/projects']);
  }

  getProgressColor(progress: number): string {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-gray-400';
  }
}
