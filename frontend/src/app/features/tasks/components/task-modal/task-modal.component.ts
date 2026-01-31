import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TaskService, CreateTaskDto } from '../../services/task.service';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" *ngIf="isOpen">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
        <h2 class="text-xl font-bold mb-4">{{ 'TASKS.NEW_TASK' | translate }}</h2>
        
        <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="objective">{{ 'TASKS.DETAIL.OBJECTIVE' | translate }}</label>
            <input id="objective" type="text" formControlName="objective" 
                   class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
          </div>

          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="dod">{{ 'TASKS.DETAIL.DEFINITION_OF_DONE' | translate }}</label>
            <textarea id="utils-dod" formControlName="definitionOfDone" 
                      class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" rows="3"></textarea>
          </div>

          <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2" for="evidence-type">{{ 'TASKS.DETAIL.EVIDENCE_TYPE' | translate }}</label>
              <select id="evidence-type" formControlName="evidenceType" 
                      class="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                <option [value]="1">{{ 'TASKS.EVIDENCE.LINK' | translate }}</option>
                <option [value]="2">{{ 'TASKS.EVIDENCE.FILE' | translate }}</option>
                <option [value]="3">{{ 'TASKS.EVIDENCE.SCREENSHOT' | translate }}</option>
              </select>
            </div>
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2" for="size">{{ 'TASKS.DETAIL.SIZE_AUTO' | translate }}</label>
              <select id="size" formControlName="size" 
                      class="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-gray-100"
                      [attr.disabled]="true">
                <option [value]="1">{{ 'TASKS.SIZE.S' | translate }}</option>
                <option [value]="2">{{ 'TASKS.SIZE.M' | translate }}</option>
                <option [value]="3">{{ 'TASKS.SIZE.L' | translate }}</option>
              </select>
            </div>
          </div>

          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="target-date">{{ 'TASKS.DETAIL.TARGET_DATE' | translate }}</label>
            <input id="target-date" type="date" formControlName="targetDate" 
                   (change)="onTargetDateChange($event)"
                   class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
          </div>

          <div class="flex justify-end gap-2">
            <button type="button" (click)="close()" class="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded">{{ 'COMMON.CANCEL' | translate }}</button>
            <button type="submit" id="save-task-btn" 
                    class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
              {{ 'COMMON.SAVE' | translate }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class TaskModalComponent {
  @Output() taskCreated = new EventEmitter<void>();

  isOpen = false;
  taskForm: FormGroup;

  // Default values
  currentBoardId = 1; // HARDCODED for MVP
  currentColumnId = 1; // HARDCODED "Backlog"

  constructor(private fb: FormBuilder, private taskService: TaskService) {
    this.taskForm = this.fb.group({
      objective: ['', Validators.required],
      definitionOfDone: ['', Validators.required],
      evidenceType: [1, Validators.required],
      size: [1, Validators.required],
      targetDate: ['']
    });
  }

  open(boardId: number, columnId: number) {
    this.currentBoardId = boardId;
    this.currentColumnId = columnId;
    this.isOpen = true;

    // Set default targetDate to Today (Local)
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    this.taskForm.reset({ evidenceType: 1, size: 1, targetDate: todayStr });
  }

  onTargetDateChange(event: any) {
    const val = event.target.value;
    if (!val) return;

    const targetDate = new Date(val);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    targetDate.setHours(0, 0, 0, 0);

    if (targetDate < today) return;

    const workingDays = this.calculateWorkingDays(today, targetDate);

    let size = 1; // S
    if (workingDays === 2) size = 2; // M
    else if (workingDays > 2) size = 3; // L

    this.taskForm.patchValue({ size: size });
  }

  private calculateWorkingDays(startDate: Date, endDate: Date): number {
    let count = 0;
    const curDate = new Date(startDate.getTime());
    while (curDate <= endDate) {
      const dayOfWeek = curDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        count++;
      }
      curDate.setDate(curDate.getDate() + 1);
    }
    return count;
  }

  close() {
    this.isOpen = false;
  }

  onSubmit() {
    if (this.taskForm.valid) {
      const rawValues = this.taskForm.getRawValue();
      let targetDate = rawValues.targetDate;
      if (targetDate) {
        // Fix Timezone: Set to Noon to avoid -7h shift pushing it to previous day
        const date = new Date(targetDate);
        date.setHours(12, 0, 0, 0);
        targetDate = date.toISOString();
      }

      const dto: CreateTaskDto = {
        boardId: this.currentBoardId,
        columnId: this.currentColumnId,
        ...rawValues,
        targetDate: targetDate, // Use the adjusted date
        evidenceType: Number(rawValues.evidenceType),
        size: Number(rawValues.size)
      };

      this.taskService.createTask(dto).subscribe({
        next: () => {
          this.taskCreated.emit();
          this.close();
        },
        error: (err) => console.error('Failed to create task', err)
      });
    }
  }
}
