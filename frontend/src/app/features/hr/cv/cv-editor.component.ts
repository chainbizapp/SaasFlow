import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CvService, EmployeeCV, CVExperience, CVSkill, CVEducation, CVLanguage } from '../../../core/services/cv.service';
import { CvPreviewComponent } from './components/cv-preview/cv-preview.component';

@Component({
  selector: 'app-cv-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, CvPreviewComponent],
  template: `
    <div class="cv-container">
      <header class="page-header">
        <button class="btn-back" routerLink="/hr/employees">← Back to Employees</button>
        <h1>Employee CV</h1>
      </header>

      @if (loading()) {
        <div class="loading">Loading CV data...</div>
      } @else if (cv()) {
        <div class="cv-content">
          <!-- Profile Header -->
          <div class="profile-header">
            <div class="profile-info">
              <h2>{{ cv()!.employeeName || 'Employee' }}</h2>
              <p class="title">{{ cv()!.title || 'No title set' }}</p>
              <div class="contact-info">
                @if (cv()!.email) { <span>📧 {{ cv()!.email }}</span> }
                @if (cv()!.phone) { <span>📞 {{ cv()!.phone }}</span> }
                @if (cv()!.location) { <span>📍 {{ cv()!.location }}</span> }
              </div>
            </div>
            <div class="actions">
              <!-- Mode Toggle -->
              <div class="mode-toggle">
                <button 
                  class="toggle-btn" 
                  [class.active]="viewMode() === 'edit'" 
                  (click)="setViewMode('edit')">
                  ✏️ Edit
                </button>
                <button 
                  class="toggle-btn" 
                  [class.active]="viewMode() === 'preview'" 
                  (click)="setViewMode('preview')">
                  👁️ Preview
                </button>
              </div>
              <button class="btn-secondary" (click)="downloadPdf()" [disabled]="downloading()">
                {{ downloading() ? 'Generating...' : '📄 Download PDF' }}
              </button>
              <button class="btn-primary" (click)="saveCV()" [disabled]="saving()" *ngIf="viewMode() === 'edit'">
                {{ saving() ? 'Saving...' : '💾 Save Changes' }}
              </button>
            </div>
          </div>

          <!-- Edit Mode -->
          @if (viewMode() === 'edit') {
            <!-- Title & Summary -->
            <section class="cv-section">
              <h3>Professional Summary</h3>
              <div class="form-group">
                <label for="title">Title / Headline</label>
                <input id="title" type="text" [(ngModel)]="editForm.title" 
                       placeholder="e.g. Senior Full-Stack Developer" />
              </div>
              <div class="form-group">
                <label for="summary">Summary</label>
                <textarea id="summary" [(ngModel)]="editForm.summary" rows="4"
                          placeholder="A brief professional summary..."></textarea>
              </div>
            </section>

            <!-- Skills -->
            <section class="cv-section">
              <div class="section-header">
                <h3>Skills & Technologies</h3>
                <button class="btn-add" (click)="addSkill()">+ Add Skill</button>
              </div>
              <div class="skills-grid">
                @for (skill of editForm.skills; track $index) {
                  <div class="skill-item">
                    <select [(ngModel)]="skill.category">
                      <option value="Frontend">Frontend</option>
                      <option value="Backend">Backend</option>
                      <option value="Database">Database</option>
                      <option value="DevOps">DevOps</option>
                      <option value="Programming">Programming</option>
                      <option value="Tools">Tools</option>
                      <option value="Other">Other</option>
                    </select>
                    <input type="text" [(ngModel)]="skill.name" placeholder="Skill name" />
                    <button class="btn-remove" (click)="removeSkill($index)">×</button>
                  </div>
                }
              </div>
            </section>

            <!-- Experience -->
            <section class="cv-section">
              <div class="section-header">
                <h3>Work Experience</h3>
                <button class="btn-add" (click)="addExperience()">+ Add Experience</button>
              </div>
              @for (exp of editForm.experiences; track $index) {
                <div class="experience-card">
                  <div class="exp-header">
                    <input type="text" [(ngModel)]="exp.position" placeholder="Job Title" class="job-title-input" />
                    <button class="btn-remove" (click)="removeExperience($index)">🗑️</button>
                  </div>
                  <div class="exp-row">
                    <input type="text" [(ngModel)]="exp.company" placeholder="Company Name" />
                    <input type="text" [(ngModel)]="exp.location" placeholder="Location" />
                  </div>
                  <div class="exp-row">
                    <div class="date-group">
                      <label>From</label>
                      <input type="date" [(ngModel)]="exp.startDate" />
                    </div>
                    <div class="date-group">
                      <label>To</label>
                      <input type="date" [(ngModel)]="exp.endDate" placeholder="Present" />
                    </div>
                  </div>
                  <div class="form-group">
                    <label>Description / Projects</label>
                    <textarea [(ngModel)]="exp.description" rows="4" 
                              placeholder="Describe your responsibilities, achievements, projects..."></textarea>
                  </div>
                </div>
              }
            </section>

            <!-- Education -->
            <section class="cv-section">
              <div class="section-header">
                <h3>Education</h3>
                <button class="btn-add" (click)="addEducation()">+ Add Education</button>
              </div>
              @for (edu of editForm.educations; track $index) {
                <div class="education-card">
                  <input type="text" [(ngModel)]="edu.degree" placeholder="Degree / Certificate" />
                  <input type="text" [(ngModel)]="edu.institution" placeholder="Institution" />
                  <input type="text" [(ngModel)]="edu.year" placeholder="Year (e.g. 2022)" />
                  <button class="btn-remove" (click)="removeEducation($index)">×</button>
                </div>
              }
            </section>

            <!-- Languages -->
            <section class="cv-section">
              <div class="section-header">
                <h3>Languages</h3>
                <button class="btn-add" (click)="addLanguage()">+ Add Language</button>
              </div>
              <div class="languages-grid">
                @for (lang of editForm.languages; track $index) {
                  <div class="language-item">
                    <input type="text" [(ngModel)]="lang.name" placeholder="Language" />
                    <select [(ngModel)]="lang.level">
                      <option value="Native">Native</option>
                      <option value="Fluent">Fluent</option>
                      <option value="Professional">Professional</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Basic">Basic</option>
                    </select>
                    <button class="btn-remove" (click)="removeLanguage($index)">×</button>
                  </div>
                }
              </div>
            </section>
          }

          <!-- Preview Mode -->
          @if (viewMode() === 'preview') {
            <app-cv-preview [cv]="getPreviewData()"></app-cv-preview>
          }
        </div>
      } @else {
        <div class="error-state">Unable to load CV data.</div>
      }

      @if (error()) {
        <div class="error-toast">{{ error() }}</div>
      }
      @if (success()) {
        <div class="success-toast">{{ success() }}</div>
      }
    </div>
  `,
  styles: [`
    .cv-container {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 24px;
    }

    .page-header h1 {
      margin: 16px 0 0;
      font-size: 28px;
      color: #1e293b;
    }

    .btn-back {
      background: none;
      border: none;
      color: #6366f1;
      cursor: pointer;
      font-size: 14px;
    }

    .profile-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .profile-info h2 {
      margin: 0;
      font-size: 24px;
    }

    .profile-info .title {
      opacity: 0.9;
      margin: 4px 0 16px;
    }

    .contact-info {
      display: flex;
      gap: 16px;
      font-size: 14px;
      opacity: 0.9;
      flex-wrap: wrap;
    }

    .actions {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }

    /* Mode Toggle Styles */
    .mode-toggle {
      display: flex;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      overflow: hidden;
    }

    .toggle-btn {
      padding: 10px 16px;
      border: none;
      background: transparent;
      color: white;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .toggle-btn:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .toggle-btn.active {
      background: white;
      color: #6366f1;
    }

    .btn-primary, .btn-secondary, .btn-add {
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      border: none;
    }

    .btn-primary {
      background: white;
      color: #6366f1;
    }

    .btn-secondary {
      background: rgba(255,255,255,0.2);
      color: white;
      border: 1px solid rgba(255,255,255,0.3);
    }

    .btn-add {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 8px 16px;
      font-size: 14px;
    }

    .btn-remove {
      background: #fee2e2;
      color: #dc2626;
      border: none;
      border-radius: 4px;
      padding: 4px 8px;
      cursor: pointer;
    }

    .cv-section {
      background: white;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .section-header h3 {
      margin: 0;
      color: #1e293b;
    }

    .cv-section h3 {
      margin: 0 0 16px;
      color: #1e293b;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-group label {
      display: block;
      font-size: 12px;
      color: #64748b;
      margin-bottom: 6px;
      text-transform: uppercase;
      font-weight: 500;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 14px;
      box-sizing: border-box;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .skills-grid, .languages-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .skill-item, .language-item {
      display: flex;
      gap: 8px;
      align-items: center;
      background: #f8fafc;
      padding: 8px 12px;
      border-radius: 8px;
    }

    .skill-item select, .language-item select {
      padding: 8px;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
    }

    .skill-item input, .language-item input {
      padding: 8px;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      width: 150px;
    }

    .experience-card, .education-card {
      background: #f8fafc;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;
    }

    .exp-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .job-title-input {
      font-size: 16px;
      font-weight: 600;
      border: none;
      background: transparent;
      flex: 1;
    }

    .exp-row {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
    }

    .exp-row input {
      flex: 1;
      padding: 10px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
    }

    .date-group {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .date-group label {
      font-size: 11px;
      color: #64748b;
      margin-bottom: 4px;
    }

    .date-group input {
      padding: 10px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
    }

    .education-card {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .education-card input {
      flex: 1;
      padding: 10px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
    }

    .loading {
      text-align: center;
      padding: 40px;
      color: #64748b;
    }

    .error-state {
      text-align: center;
      padding: 40px;
      color: #dc2626;
    }

    .error-toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #dc2626;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
    }

    .success-toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #16a34a;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
    }
  `]
})
export class CvEditorComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cvService = inject(CvService);

  loading = signal(true);
  saving = signal(false);
  downloading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  cv = signal<EmployeeCV | null>(null);
  viewMode = signal<'edit' | 'preview'>('edit');

  editForm: EmployeeCV = {
    id: 0,
    employeeId: 0,
    title: '',
    summary: '',
    experiences: [],
    skills: [],
    educations: [],
    languages: []
  };

  private employeeId = 0;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('employeeId');
    if (id) {
      this.employeeId = +id;
      this.loadCV();
    } else {
      this.error.set('Employee ID not provided');
      this.loading.set(false);
    }
  }

  loadCV(): void {
    this.loading.set(true);
    this.cvService.getCV(this.employeeId).subscribe({
      next: (cv) => {
        this.cv.set(cv);
        this.editForm = { ...cv };
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load CV data');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  setViewMode(mode: 'edit' | 'preview'): void {
    this.viewMode.set(mode);
  }

  getPreviewData(): EmployeeCV {
    // Return current edit form data for preview (live preview)
    return {
      ...this.editForm,
      employeeName: this.cv()?.employeeName,
      email: this.cv()?.email,
      phone: this.cv()?.phone,
      location: this.cv()?.location
    };
  }

  saveCV(): void {
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    this.cvService.updateCV(this.employeeId, this.editForm).subscribe({
      next: (cv) => {
        this.cv.set(cv);
        this.editForm = { ...cv };
        this.saving.set(false);
        this.success.set('CV saved successfully!');
        setTimeout(() => this.success.set(null), 3000);
      },
      error: (err) => {
        this.error.set('Failed to save CV');
        this.saving.set(false);
        console.error(err);
        setTimeout(() => this.error.set(null), 5000);
      }
    });
  }

  downloadPdf(): void {
    this.downloading.set(true);
    this.cvService.downloadPdf(this.employeeId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `CV_${this.cv()?.employeeName || this.employeeId}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.downloading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to generate PDF');
        this.downloading.set(false);
        setTimeout(() => this.error.set(null), 5000);
      }
    });
  }

  addSkill(): void {
    this.editForm.skills.push({ id: 0, category: 'Frontend', name: '' });
  }

  removeSkill(index: number): void {
    this.editForm.skills.splice(index, 1);
  }

  addExperience(): void {
    this.editForm.experiences.push({
      id: 0,
      company: '',
      position: '',
      startDate: '',
      endDate: undefined,
      location: '',
      description: '',
      orderIndex: this.editForm.experiences.length
    });
  }

  removeExperience(index: number): void {
    this.editForm.experiences.splice(index, 1);
  }

  addEducation(): void {
    this.editForm.educations.push({
      id: 0,
      institution: '',
      degree: '',
      year: '',
      orderIndex: this.editForm.educations.length
    });
  }

  removeEducation(index: number): void {
    this.editForm.educations.splice(index, 1);
  }

  addLanguage(): void {
    this.editForm.languages.push({ id: 0, name: '', level: 'Intermediate' });
  }

  removeLanguage(index: number): void {
    this.editForm.languages.splice(index, 1);
  }
}
