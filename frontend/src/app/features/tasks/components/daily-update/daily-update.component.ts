import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

interface DailyUpdate {
    id: number;
    yesterdayWork: string;
    todayPlan: string;
    blockers?: string;
    submissionDate: string;
}

@Component({
    selector: 'app-daily-update',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="h-full p-4 flex flex-col">
      <h1 class="text-2xl font-bold mb-4">Daily Updates</h1>
      
      <div class="mb-6 bg-white p-4 rounded shadow">
        <h2 class="text-lg font-bold mb-2">Submit New Update</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="mb-4">
            <label class="block text-gray-700 font-bold mb-2">What did you achieve yesterday?</label>
            <textarea formControlName="yesterdayWork" class="w-full border p-2 rounded" rows="3"></textarea>
          </div>
          <div class="mb-4">
            <label class="block text-gray-700 font-bold mb-2">What is your plan for today?</label>
            <textarea formControlName="todayPlan" class="w-full border p-2 rounded" rows="3"></textarea>
          </div>
          <div class="mb-4">
            <label class="block text-gray-700 font-bold mb-2">Any blockers?</label>
            <textarea formControlName="blockers" class="w-full border p-2 rounded" rows="2"></textarea>
          </div>
          <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" [disabled]="form.invalid">
            Submit Update
          </button>
        </form>
      </div>

      <div class="flex-grow overflow-y-auto">
        <h2 class="text-lg font-bold mb-2">History</h2>
        <div *ngFor="let update of updates" class="bg-gray-50 border-l-4 border-blue-500 p-3 mb-2 rounded">
            <div class="text-xs text-gray-500 mb-1">{{ update.submissionDate | date:'medium' }}</div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                    <span class="font-bold text-xs uppercase text-gray-500">Yesterday</span>
                    <p class="text-sm">{{ update.yesterdayWork }}</p>
                </div>
                <div>
                    <span class="font-bold text-xs uppercase text-gray-500">Today</span>
                    <p class="text-sm">{{ update.todayPlan }}</p>
                </div>
                <div *ngIf="update.blockers">
                    <span class="font-bold text-xs uppercase text-red-500">Blockers</span>
                    <p class="text-sm text-red-700">{{ update.blockers }}</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  `
})
export class DailyUpdateComponent implements OnInit {
    form: FormGroup;
    updates: DailyUpdate[] = [];
    apiUrl = `${environment.apiUrl}/daily-updates`;

    constructor(private fb: FormBuilder, private http: HttpClient) {
        this.form = this.fb.group({
            yesterdayWork: ['', Validators.required],
            todayPlan: ['', Validators.required],
            blockers: ['']
        });
    }

    ngOnInit() {
        this.loadUpdates();
    }

    loadUpdates() {
        this.http.get<DailyUpdate[]>(`${this.apiUrl}/my`).subscribe(data => {
            this.updates = data;
        });
    }

    onSubmit() {
        if (this.form.valid) {
            this.http.post<DailyUpdate>(this.apiUrl, this.form.value).subscribe({
                next: (newUpdate) => {
                    this.updates.unshift(newUpdate);
                    this.form.reset();
                },
                error: (err) => alert('Failed to submit: ' + err.message)
            });
        }
    }
}
