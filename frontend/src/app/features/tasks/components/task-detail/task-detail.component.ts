import { Component, EventEmitter, Output, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TaskService, TaskItem, UpdateTaskDto } from '../../services/task.service';
import { TeamService, TeamMember } from '../../../../core/services/team.service';
import { ProjectService } from '../../../../core/services/sales/project.service';
import { environment } from '../../../../../environments/environment';

@Component({
    selector: 'app-task-detail',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TranslateModule],
    template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm" *ngIf="isOpen">
      <form [formGroup]="editForm" (ngSubmit)="onSubmit()" class="bg-white rounded-xl shadow-2xl w-full max-w-7xl h-[85vh] flex flex-col overflow-hidden">
        
        <!-- Header -->
        <div class="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex-shrink-0 gap-4">
          <div class="flex items-center gap-4 flex-grow min-w-0">
             <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                <i class="bi bi-pencil-square"></i>
             </div>
             <div class="flex-shrink-0">
               <h2 class="text-lg font-bold text-gray-800 whitespace-nowrap">{{ 'TASKS.EDIT_TASK' | translate }}</h2>
             </div>
             
             <div class="w-px h-8 bg-gray-300 mx-2 flex-shrink-0"></div>

             <div class="flex-grow flex flex-col justify-center min-w-0">
                <input type="text" formControlName="objective" 
                       placeholder="What needs to be done?"
                       class="w-full text-base font-semibold text-gray-800 placeholder-gray-400 border-none p-0 focus:ring-0 bg-transparent h-6 leading-6 truncate">
             </div>
          </div>

          <div class="flex items-center gap-3 flex-shrink-0">
            <button type="button" (click)="deleteTask()" 
                    class="text-red-500 hover:text-red-700 hover:bg-red-50 font-medium rounded-lg text-sm px-3 py-2 transition-colors border border-transparent hover:border-red-200" title="Delete Task">
                <i class="bi bi-trash"></i>
            </button>
            <button type="submit" 
                    class="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-bold rounded-lg text-sm px-4 py-2 focus:outline-none shadow-md transition-all">
                {{ 'COMMON.SAVE' | translate }}
            </button>
            <div class="w-px h-6 bg-gray-300 mx-1"></div>
            <button type="button" (click)="close()" class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-all">
                <i class="bi bi-x-lg text-sm"></i>
            </button>
          </div>
        </div>

        <div *ngIf="loading" class="flex-grow flex items-center justify-center">
            <div class="text-center">
                <div class="animate-spin inline-block w-10 h-10 border-[3px] border-current border-t-transparent text-blue-600 rounded-full mb-3" role="status"></div>
                <p class="text-sm text-gray-500 font-medium">{{ 'COMMON.LOADING_DETAILS' | translate }}</p>
            </div>
        </div>
        
        <div *ngIf="!loading && task" class="flex-grow flex overflow-hidden">
            <div class="flex w-full h-full">
                
                <!-- Main Content (Left) -->
                <div class="flex-1 flex flex-col overflow-hidden bg-white">
                    
                    <!-- Tab Navigation -->
                    <div class="border-b border-gray-200 px-6 pt-0 flex-shrink-0">
                        <nav class="-mb-px flex space-x-8" aria-label="Tabs">
                            <button type="button" 
                                    (click)="activeTab = 'general'"
                                    [class.border-blue-500]="activeTab === 'general'"
                                    [class.text-blue-600]="activeTab === 'general'"
                                    [class.border-transparent]="activeTab !== 'general'"
                                    [class.text-gray-500]="activeTab !== 'general'"
                                    class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors hover:text-gray-700 hover:border-gray-300">
                                {{ 'TASKS.TABS.GENERAL' | translate }}
                            </button>
                            <button type="button" 
                                    (click)="activeTab = 'evidence'"
                                    [class.border-blue-500]="activeTab === 'evidence'"
                                    [class.text-blue-600]="activeTab === 'evidence'"
                                    [class.border-transparent]="activeTab !== 'evidence'"
                                    [class.text-gray-500]="activeTab !== 'evidence'"
                                    class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors hover:text-gray-700 hover:border-gray-300">
                                {{ 'TASKS.TABS.EVIDENCE' | translate }}
                            </button>
                        </nav>
                    </div>

                    <div class="flex-1 overflow-y-auto p-6 md:p-8">
                        
                        <!-- General Tab -->
                        <div *ngIf="activeTab === 'general'" class="space-y-8 animate-fadeIn">

                             <!-- Project Name -->
                             <div class="relative">
                                <label class="block text-gray-700 text-sm font-bold mb-2 flex items-center gap-2">
                                   <i class="bi bi-folder-fill text-indigo-500"></i> {{ 'TASKS.DETAIL.PROJECT_NAME' | translate }}
                                </label>
                                <input type="text" formControlName="projectName" 
                                       placeholder="e.g. LeaveFlow Phase 2"
                                       (focus)="onProjectFocus()"
                                       (input)="onProjectInput($event)"
                                       (blur)="delayHideProjectSuggestions()"
                                       class="w-full text-base placeholder-gray-300 border-none border-b-2 border-gray-200 focus:border-indigo-500 focus:ring-0 px-0 py-2 transition-colors bg-transparent">
                                
                                <div *ngIf="showProjectSuggestions" class="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                                    <div *ngFor="let proj of filteredProjects" 
                                         (mousedown)="$event.preventDefault(); selectProject(proj)"
                                         class="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 flex items-center gap-2">
                                        <i class="bi bi-folder2-open text-gray-400"></i> {{ proj }}
                                    </div>
                                    <div *ngIf="filteredProjects.length === 0" class="px-4 py-2 text-xs text-gray-500 italic">
                                        Type to create a new project name...
                                    </div>
                                </div>
                            </div>

                            <!-- Meta Fields Grid -->
                            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <!-- Status -->
                                <div>
                                    <label class="block text-gray-600 text-xs font-bold mb-1.5 ml-1">{{ 'TASKS.DETAIL.STATUS' | translate }}</label>
                                    <div class="bg-white p-2.5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-2">
                                        <span class="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                                        <span class="font-bold text-gray-700 text-sm">{{ task.column?.name }}</span>
                                    </div>
                                </div>

                                <!-- Assignee -->
                                <div>
                                    <label class="block text-gray-600 text-xs font-bold mb-1.5 ml-1">{{ 'TASKS.DETAIL.ASSIGNEE' | translate }}</label>
                                    <div class="relative">
                                        <select formControlName="ownerId" 
                                                class="appearance-none w-full bg-white border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 pr-8 shadow-sm">
                                            <option [value]="null">{{ 'COMMON.UNASSIGNED' | translate }}</option>
                                            <option *ngFor="let member of members" [value]="member.id">
                                                {{ member.taskNickName || member.fullName }}
                                            </option>
                                        </select>
                                        <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                                            <i class="bi bi-person-fill"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Size & Date -->
                                <div class="flex gap-4">
                                    <div class="flex-1">
                                        <label class="block text-gray-600 text-xs font-bold mb-1.5 ml-1">{{ 'TASKS.DETAIL.SIZE' | translate }}</label>
                                        <div class="flex gap-1">
                                            <label class="flex-1 cursor-pointer">
                                                <input type="radio" formControlName="size" [value]="1" class="peer sr-only">
                                                <div class="text-center py-2 border rounded-md text-xs font-semibold text-gray-500 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-600 hover:bg-white transition-all">S</div>
                                            </label>
                                            <label class="flex-1 cursor-pointer">
                                                <input type="radio" formControlName="size" [value]="2" class="peer sr-only">
                                                <div class="text-center py-2 border rounded-md text-xs font-semibold text-gray-500 peer-checked:bg-indigo-50 peer-checked:border-indigo-500 peer-checked:text-indigo-600 hover:bg-white transition-all">M</div>
                                            </label>
                                            <label class="flex-1 cursor-pointer">
                                                <input type="radio" formControlName="size" [value]="3" class="peer sr-only">
                                                <div class="text-center py-2 border rounded-md text-xs font-semibold text-gray-500 peer-checked:bg-purple-50 peer-checked:border-purple-500 peer-checked:text-purple-600 hover:bg-white transition-all">L</div>
                                            </label>
                                        </div>
                                    </div>

                                    <div class="flex-1">
                                        <label class="block text-gray-600 text-xs font-bold mb-1.5 ml-1">{{ 'TASKS.DETAIL.START_DATE' | translate }}</label>
                                        <input type="date" formControlName="startDate" 
                                               class="bg-white border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 py-2 shadow-sm">
                                    </div>

                                     <div class="flex-1">
                                        <label class="block text-gray-600 text-xs font-bold mb-1.5 ml-1">{{ 'TASKS.DETAIL.DUE_DATE' | translate }}</label>
                                        <input type="date" formControlName="targetDate" 
                                               class="bg-white border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 py-2 shadow-sm">
                                    </div>
                                </div>

                                <!-- Tags -->
                                <div>
                                    <label class="block text-gray-600 text-xs font-bold mb-1.5 ml-1">{{ 'TASKS.DETAIL.TAGS' | translate }}</label>
                                    <div class="flex flex-wrap gap-1.5 mb-2" *ngIf="tags.length > 0">
                                        <span *ngFor="let tag of tags; let i = index" class="animate-fadeIn bg-blue-50 text-blue-700 text-[11px] font-semibold px-2 py-0.5 rounded border border-blue-100 flex items-center gap-1 group">
                                            {{ tag }}
                                            <button type="button" (click)="removeTag(i)" class="text-blue-300 hover:text-red-500 focus:outline-none">
                                                <i class="bi bi-x"></i>
                                            </button>
                                        </span>
                                    </div>
                                    <div class="relative">
                                        <div class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
                                            <i class="bi bi-tag text-gray-400 text-sm"></i>
                                        </div>
                                        <input #tagInput type="text" 
                                               (input)="onTagInput($event)"
                                               (focus)="onTagFocus()"
                                               (keydown.enter)="$event.preventDefault(); addTag($event)"
                                               (blur)="showTagSuggestions = false"
                                               placeholder="Add tag..." 
                                               class="bg-white border border-gray-200 text-gray-700 text-xs rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-8 p-2 shadow-sm">
                                        
                                         <!-- Suggestions Dropdown -->
                                        <div *ngIf="showTagSuggestions && filteredTags.length > 0" 
                                             class="absolute top-full mt-1 left-0 z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl max-h-32 overflow-y-auto">
                                            <div *ngFor="let tag of filteredTags" 
                                                 (mousedown)="$event.preventDefault(); selectTag(tag, tagInput)"
                                                 class="flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer text-xs text-gray-700">
                                                {{ tag }}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Description -->
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2 flex items-center gap-2">
                                    <i class="bi bi-list-check text-blue-500"></i> {{ 'TASKS.DETAIL.DEFINITION_OF_DONE' | translate }}
                                </label>
                                <textarea formControlName="definitionOfDone" 
                                          placeholder="List the criteria for completion..."
                                          class="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all resize-none text-gray-700 leading-relaxed"></textarea>
                            </div>
                        </div>

                        <!-- Evidence Tab -->
                        <div *ngIf="activeTab === 'evidence'" class="animate-fadeIn">
                            
                            <div class="bg-gray-50 rounded-xl border border-gray-200 p-5">
                                <!-- Helper -->
                                <div class="flex items-start gap-3 mb-6 bg-blue-50/50 p-3 rounded-lg border border-blue-100/50">
                                    <i class="bi bi-info-circle-fill text-blue-400 mt-0.5"></i>
                                    <div class="text-xs text-blue-800">
                                        <p class="font-semibold mb-1">Quick Tip</p>
                                        <p class="opacity-80">You can paste screenshots directly from your clipboard (Ctrl+V) anywhere in this window.</p>
                                    </div>
                                </div>

                                <div class="flex flex-col gap-4">
                                    <!-- Inputs -->
                                    <div class="flex gap-4 items-end">
                                        <div class="w-1/3">
                                            <label class="block text-xs font-semibold text-gray-500 mb-1">Type</label>
                                            <select formControlName="evidenceType" 
                                                    class="w-full bg-white border border-gray-300 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5">
                                                <option [value]="1">Link (URL)</option>
                                                <option [value]="2">File Upload</option>
                                                <option [value]="3">Screenshot</option>
                                            </select>
                                        </div>

                                        <div class="flex-grow">
                                            <!-- Link Input -->
                                            <div *ngIf="editForm.get('evidenceType')?.value == 1" class="flex gap-2">
                                                <input #evidenceUrl type="url" placeholder="https://example.com/proof" 
                                                       class="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5">
                                                <button type="button" (click)="onUploadEvidence(null, evidenceUrl.value); evidenceUrl.value=''" 
                                                        class="text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 focus:outline-none shadow-sm transition-colors whitespace-nowrap">
                                                    Add Link
                                                </button>
                                            </div>

                                            <!-- File Button -->
                                            <div *ngIf="editForm.get('evidenceType')?.value != 1">
                                                <input type="file" (change)="onFileSelected($event)" #fileInput class="hidden">
                                                <button type="button" (click)="fileInput.click()" 
                                                        class="w-full text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 focus:ring-4 focus:outline-none focus:ring-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 text-center inline-flex items-center justify-center gap-2 transition-all">
                                                    <i class="bi" [class.bi-file-earmark-arrow-up]="editForm.get('evidenceType')?.value == 2" [class.bi-camera]="editForm.get('evidenceType')?.value == 3"></i>
                                                    {{ editForm.get('evidenceType')?.value == 2 ? 'Choose File' : 'Upload Screenshot' }}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- Image Carousel -->
                                    <div *ngIf="hasImages" class="mt-6">
                                        <p class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Images & Screenshots</p>
                                        <div class="flex overflow-x-auto gap-4 p-1 pb-4 snap-x">
                                            <div *ngFor="let img of imageEvidence" class="snap-center flex-shrink-0 relative group">
                                                <a [href]="getEvidenceUrl(img.value)" target="_blank" class="block bg-white p-2 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all">
                                                    <img [src]="getEvidenceUrl(img.value)" class="h-40 w-auto rounded object-cover" alt="Evidence">
                                                </a>
                                                <button type="button" (click)="onDeleteEvidence(img.id)" 
                                                        class="absolute -top-2 -right-2 bg-white text-red-500 shadow-md p-1.5 rounded-full hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 z-10 border border-gray-100" title="Delete Image">
                                                    <i class="bi bi-trash text-sm"></i>
                                                </button>
                                                <div class="absolute bottom-2 left-2 right-2 bg-black/50 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded truncate pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {{ img.value }}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Other Attachments List -->
                                    <div *ngIf="otherEvidence.length > 0" class="mt-4">
                                        <p class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Documents & Links</p>
                                        <div class="grid grid-cols-1 gap-2">
                                            <div *ngFor="let ev of otherEvidence" class="group flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm hover:border-blue-300 transition-all">
                                                <div class="flex items-center gap-3 overflow-hidden">
                                                    <div class="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0">
                                                        <i class="bi" [class.bi-link-45deg]="ev.type === 1" [class.bi-file-earmark-text]="ev.type !== 1"></i>
                                                    </div>
                                                    <div class="flex flex-col overflow-hidden">
                                                        <a [href]="getEvidenceUrl(ev.value)" target="_blank" class="text-sm font-medium text-gray-700 hover:text-blue-600 truncate transition-colors">{{ ev.value }}</a>
                                                        <span class="text-[10px] text-gray-400">{{ ev.uploadedAt | date:'MMM d, h:mm a' }}</span>
                                                    </div>
                                                </div>
                                                <button type="button" (click)="onDeleteEvidence(ev.id)" 
                                                        class="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-colors" title="Delete Evidence">
                                                    <i class="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Sidebar (Notes) -->
                <div class="w-96 border-l border-gray-200 bg-gray-50/50 flex flex-col flex-shrink-0">
                <div class="px-5 h-[54px] flex items-center border-b border-gray-200 bg-gray-50">
                    <label class="block text-gray-700 text-sm font-bold flex items-center gap-2">
                        <i class="bi bi-chat-left-text text-blue-500"></i> {{ 'TASKS.DETAIL.NOTES' | translate }}
                    </label>
                </div>

                    <!-- Note List -->
                    <div class="flex-grow overflow-y-auto p-4 space-y-4">
                        <div *ngIf="combinedActivity.length === 0" class="text-center py-10 text-gray-400 text-sm italic">
                            <i class="bi bi-chat-square-dots block text-2xl mb-2 opacity-50"></i>
                            {{ 'TASKS.DETAIL.NO_NOTES' | translate }}
                        </div>
                        
                        <div *ngFor="let item of combinedActivity" class="flex gap-3 group">
                            <!-- Avatar -->
                            <div class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm"
                                 [ngClass]="item.type === 'note' ? 'bg-white border border-gray-200 text-blue-600' : 'bg-gray-100 border border-gray-200 text-gray-500'">
                                <i *ngIf="item.type === 'log'" class="bi bi-clock-history"></i>
                                <span *ngIf="item.type === 'note'">{{ item.initials }}</span>
                            </div>
                            
                            <div class="flex-grow min-w-0">
                                <div class="flex items-center justify-between mb-1">
                                    <span class="text-xs font-bold text-gray-700">{{ item.userName }}</span>
                                    <span class="text-[10px] text-gray-400">{{ item.date | date:'MMM d, h:mm a' }}</span>
                                </div>
                                
                                <!-- Note Content -->
                                <div *ngIf="item.type === 'note'" class="bg-white p-3 rounded-lg rounded-tl-none border border-gray-200 shadow-sm text-sm text-gray-700 whitespace-pre-wrap break-words">
                                    {{ item.content }}
                                </div>

                                <!-- Log Content -->
                                <div *ngIf="item.type === 'log'" class="text-xs text-gray-600 italic">
                                    <span class="font-semibold">{{ item.action }}:</span> {{ item.details }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Add Note Footer -->
                    <div class="p-4 border-t border-gray-200 bg-white">
                        <div class="relative">
                            <textarea #noteInput
                                   [placeholder]="'TASKS.DETAIL.NOTES_PLACEHOLDER' | translate"
                                   (keydown.enter)="$event.preventDefault(); onAddNote(noteInput)"
                                   class="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-3 pr-10 resize-none h-24 focus:bg-white transition-colors"></textarea>
                            <button type="button" (click)="onAddNote(noteInput)" 
                                    class="absolute bottom-3 right-3 text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-md p-1.5 shadow-sm transition-colors flex items-center justify-center w-8 h-8">
                                <i class="bi bi-send-fill text-xs"></i>
                            </button>
                        </div>
                        <p class="text-[10px] text-gray-400 mt-2 text-center">{{ 'TASKS.DETAIL.NOTES_SEND_HINT' | translate }}</p>
                    </div>
                </div>
                </div>
            </div>
      </form>
    </div>
  `
})
export class TaskDetailComponent {
    @Output() taskUpdated = new EventEmitter<void>();

    isOpen = false;
    loading = false;
    task: any | null = null;
    editForm: FormGroup;
    members: TeamMember[] = [];
    tags: string[] = [];
    availableTags: string[] = [];
    filteredTags: string[] = [];
    showTagSuggestions = false;
    activeTab: 'general' | 'evidence' = 'general';

    // Project Suggestions
    projects: string[] = [];
    filteredProjects: string[] = [];
    showProjectSuggestions = false;

    constructor(
        private fb: FormBuilder,
        private taskService: TaskService,
        private teamService: TeamService,
        private projectService: ProjectService
    ) {
        this.editForm = this.fb.group({
            objective: ['', Validators.required],
            projectName: [''],
            definitionOfDone: ['', Validators.required],
            evidenceType: [1, Validators.required],
            size: [1, Validators.required],
            targetDate: [''],
            startDate: [''],
            ownerId: [null]
        });
    }

    getEvidenceUrl(value: string): string {
        if (!value) return '';
        if (value.startsWith('http')) return value;
        // Strip /api from the end of apiUrl to get base
        const baseUrl = environment.apiUrl.replace('/api', '');
        return `${baseUrl}${value}`;
    }

    private formatDateForInput(dateStr: string | undefined): string {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    @HostListener('window:paste', ['$event'])
    onPaste(event: ClipboardEvent) {
        if (!this.isOpen || !this.task) return;

        const items = event.clipboardData?.items;
        if (!items) return;

        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const blob = items[i].getAsFile();
                if (blob) {
                    const fileName = `screenshot_${new Date().getTime()}.png`;
                    const file = new File([blob], fileName, { type: blob.type });

                    this.editForm.patchValue({ evidenceType: 3 });
                    this.onUploadEvidence(file, null);
                    event.preventDefault();
                    break;
                }
            }
        }
    }

    open(taskId: number) {
        this.isOpen = true;
        this.loading = true;
        this.loadMembers();
        this.taskService.getTaskById(taskId).subscribe({
            next: (task) => {
                this.task = task;
                this.editForm.patchValue({
                    objective: task.objective,
                    projectName: task.projectName,
                    definitionOfDone: task.definitionOfDone,
                    evidenceType: task.evidenceType,
                    size: task.size,
                    targetDate: this.formatDateForInput(task.targetDate),
                    startDate: this.formatDateForInput(task.startDate) || this.formatDateForInput(new Date().toISOString()),
                    ownerId: task.ownerId
                });
                this.tags = task.tags || [];
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load task', err);
                this.close();
            }
        });
    }

    loadMembers() {
        this.teamService.getCompanyMembers().subscribe(members => {
            this.members = members;
        });
        this.taskService.getTags().subscribe(tags => {
            this.availableTags = tags;
        });
    }

    close() {
        this.isOpen = false;
        this.task = null;
    }

    onFileSelected(event: any) {
        const file = event.target.files[0];
        if (file) {
            this.onUploadEvidence(file, null);
        }
    }

    onUploadEvidence(file: File | null, url: string | null) {
        if (!this.task) return;

        const typeStr = this.editForm.get('evidenceType')?.value === 1 ? 'Link'
            : this.editForm.get('evidenceType')?.value === 2 ? 'File'
                : 'Screenshot';

        this.taskService.uploadEvidence(this.task.id, file, url, typeStr).subscribe({
            next: () => {
                this.open(this.task.id);
            },
            error: (err) => alert('Upload failed: ' + (err.error?.message || err.message))
        });
    }

    onDeleteEvidence(evidenceId: number) {
        if (!this.task || !confirm('Are you sure you want to delete this evidence?')) return;

        this.taskService.deleteEvidence(this.task.id, evidenceId).subscribe({
            next: () => {
                this.open(this.task.id);
            },
            error: (err) => alert('Delete failed: ' + (err.error?.message || err.message))
        });
    }

    onAddNote(input: HTMLTextAreaElement) {
        const content = input.value.trim();
        if (!content || !this.task) return;

        this.taskService.addNote(this.task.id, content).subscribe({
            next: () => {
                input.value = '';
                this.open(this.task.id);
            },
            error: (err) => alert('Failed to add note: ' + (err.error?.message || err.message))
        });
    }

    onTagFocus() {
        // Show all tags that aren't selected yet
        this.filteredTags = this.availableTags.filter(t => !this.tags.includes(t));
        this.showTagSuggestions = true;
    }

    onTagInput(event: any) {
        const value = (event.target.value || '').toLowerCase().trim();
        if (value) {
            this.filteredTags = this.availableTags.filter(t =>
                t.toLowerCase().includes(value) && !this.tags.includes(t)
            );
        } else {
            // Show all if empty
            this.filteredTags = this.availableTags.filter(t => !this.tags.includes(t));
        }
        this.showTagSuggestions = true;
    }

    selectTag(tag: string, input: HTMLInputElement) {
        if (!this.tags.includes(tag)) {
            this.tags.push(tag);
        }
        input.value = '';
        this.filteredTags = this.availableTags.filter(t => !this.tags.includes(t));
        this.showTagSuggestions = false;
        // Keep focus? Maybe input.focus() but better to let user decide
    }

    addTag(event: any) {
        const value = (event.target.value || '').trim();
        if (value) {
            if (!this.tags.includes(value)) {
                this.tags.push(value);
                // Also add to available if new for immediate re-use in this session
                if (!this.availableTags.includes(value)) {
                    this.availableTags.push(value);
                    this.availableTags.sort();
                }
            }
            event.target.value = '';
            this.filteredTags = this.availableTags.filter(t => !this.tags.includes(t));
            this.showTagSuggestions = false; // Close after adding
        }
    }

    removeTag(index: number) {
        this.tags.splice(index, 1);
    }

    deleteTask() {
        if (!this.task || !confirm('Are you sure you want to delete this task? This action cannot be undone.')) return;

        this.taskService.deleteTask(this.task.id).subscribe({
            next: () => {
                this.taskUpdated.emit();
                this.close();
            },
            error: (err) => alert('Failed to delete task: ' + (err.error?.message || err.message))
        });
    }

    deleteSystemTag(tag: string, event: MouseEvent) {
        event.stopPropagation();
        event.preventDefault();

        if (!confirm(`Are you sure you want to delete the tag "${tag}" from the system? This will not remove it from existing tasks.`)) {
            return;
        }

        this.taskService.deleteTag(tag).subscribe({
            next: () => {
                this.availableTags = this.availableTags.filter(t => t !== tag);
                this.filteredTags = this.filteredTags.filter(t => t !== tag);
            },
            error: (err) => alert('Failed to delete tag: ' + (err.error?.message || err.message))
        });
    }

    onSubmit() {
        if (this.editForm.valid && this.task) {
            const formValue = this.editForm.value;
            let targetDate = formValue.targetDate;
            if (targetDate) {
                // Fix Timezone: Set to Noon to avoid -7h shift pushing it to previous day
                const date = new Date(targetDate);
                date.setHours(12, 0, 0, 0);
                targetDate = date.toISOString();
            }

            let startDate = formValue.startDate;
            if (startDate) {
                const date = new Date(startDate);
                date.setHours(12, 0, 0, 0);
                startDate = date.toISOString();
            }

            const dto: UpdateTaskDto = {
                ...formValue,
                targetDate: targetDate, // Use adjusted date
                startDate: startDate,
                evidenceType: Number(formValue.evidenceType),
                size: Number(formValue.size),
                ownerId: formValue.ownerId ? Number(formValue.ownerId) : undefined,
                tags: this.tags
            };

            this.taskService.updateTask(this.task.id, dto).subscribe({
                next: () => {
                    this.taskUpdated.emit();
                    this.close();
                },
                error: (err) => console.error('Failed to update task', err)
            });
        }
    }

    get imageEvidence() {
        if (!this.task?.evidence) return [];
        return this.task.evidence.filter((e: any) => this.isImage(e));
    }

    get otherEvidence() {
        if (!this.task?.evidence) return [];
        return this.task.evidence.filter((e: any) => !this.isImage(e));
    }

    get combinedActivity() {
        if (!this.task) return [];

        const notes = (this.task.notes || []).map((n: any) => ({
            type: 'note',
            id: n.id,
            userName: n.createdBy?.fullName || 'Unknown',
            initials: n.createdBy?.fullName?.charAt(0) || 'U',
            date: n.createdAt && !n.createdAt.endsWith('Z') ? n.createdAt + 'Z' : n.createdAt,
            content: n.content
        }));

        const logs = (this.task.activityLogs || []).map((l: any) => {
            const member = this.members.find(m => m.id === l.actorId);
            const userName = member ? (member.taskNickName || member.fullName) : 'Unknown';

            return {
                type: 'log',
                id: l.id,
                userName: userName,
                initials: '',
                date: l.timestamp && !l.timestamp.endsWith('Z') ? l.timestamp + 'Z' : l.timestamp,
                action: l.action,
                details: l.details
            };
        });

        // Merge and sort new to old
        return [...notes, ...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    get hasImages() {
        return this.imageEvidence.length > 0;
    }

    onProjectFocus() {
        if (!this.projects.length) {
            this.projectService.getList(1, 100).subscribe(res => {
                this.projects = res.items.map(p => p.name);
                this.filteredProjects = this.projects;
            });
        } else {
            this.filteredProjects = this.projects;
        }
        this.showProjectSuggestions = true;
    }

    onProjectInput(event: any) {
        const value = (event.target.value || '').toLowerCase().trim();
        if (value) {
            this.filteredProjects = this.projects.filter(p =>
                p.toLowerCase().includes(value)
            );
        } else {
            this.filteredProjects = this.projects;
        }
        this.showProjectSuggestions = true;
    }

    selectProject(project: string) {
        this.editForm.patchValue({ projectName: project });
        this.showProjectSuggestions = false;
    }

    delayHideProjectSuggestions() {
        setTimeout(() => {
            this.showProjectSuggestions = false;
        }, 200);
    }

    // ... existing helpers ...
    isImage(evidence: any): boolean {
        // Type 3 is explicit screenshot
        if (evidence.type === 3) return true;
        // Type 2 is file, check extension
        if (evidence.type === 2 && evidence.value) {
            const val = evidence.value.toLowerCase();
            return val.endsWith('.png') || val.endsWith('.jpg') || val.endsWith('.jpeg') || val.endsWith('.gif') || val.endsWith('.webp');
        }
        return false;
    }
}
