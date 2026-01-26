import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { ProjectService } from '../../../../core/services/sales/project.service';
import { Project, PROJECT_STATUS_LABELS, PipelineResponse } from '../../../../core/models/sales/project.model';
import { ProjectStatus } from '../../../../core/models/sales/enums';
import { ProjectCardComponent } from '../project-card/project-card.component';

@Component({
  selector: 'app-project-pipeline',
  standalone: true,
  imports: [CommonModule, RouterModule, DragDropModule, ProjectCardComponent],
  templateUrl: './project-pipeline.component.html',
  styles: [`
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 4px;
      box-shadow: 0 5px 5px -3px rgba(0, 0, 0, 0.2),
                  0 8px 10px 1px rgba(0, 0, 0, 0.14),
                  0 3px 14px 2px rgba(0, 0, 0, 0.12);
    }
    .cdk-drag-placeholder {
      opacity: 0;
    }
    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
    .project-list.cdk-drop-list-dragging .project-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `]
})
export class ProjectPipelineComponent implements OnInit {
  private readonly projectService = inject(ProjectService);

  // State
  isLoading = signal(false);
  pipeline = signal<PipelineResponse>({});

  // Constants
  statuses: ProjectStatus[] = [
    ProjectStatus.New,
    ProjectStatus.InProgress,
    ProjectStatus.Review,
    ProjectStatus.Completed,
    ProjectStatus.OnHold
  ];
  statusLabels = PROJECT_STATUS_LABELS;

  // Computed for template rendering
  getProjectsByStatus(status: ProjectStatus): Project[] {
    const key = ProjectStatus[status];
    return this.pipeline()[key] || [];
  }

  ngOnInit(): void {
    this.loadPipeline();
  }

  loadPipeline(): void {
    this.isLoading.set(true);
    this.projectService.getPipeline().subscribe({
      next: (data) => {
        // Ensure all statuses exist in data or handle in getProjectsByStatus
        this.pipeline.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load pipeline:', err);
        this.isLoading.set(false);
      }
    });
  }

  drop(event: CdkDragDrop<Project[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const project = event.previousContainer.data[event.previousIndex];
      const newStatusString = event.container.id;
      const newStatus = parseInt(newStatusString, 10) as ProjectStatus;

      // Optimistic update
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      // Call API
      this.projectService.updateStatus(project.id, newStatus).subscribe({
        error: (err) => {
          console.error('Failed to update status:', err);
          // Revert on error
          transferArrayItem(
            event.container.data,
            event.previousContainer.data,
            event.currentIndex,
            event.previousIndex,
          );
        }
      });
    }
  }

  getStatusId(status: ProjectStatus): string {
    return status.toString();
  }
}
