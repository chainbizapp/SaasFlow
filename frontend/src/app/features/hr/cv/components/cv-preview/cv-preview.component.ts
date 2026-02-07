import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmployeeCV } from '../../../../../core/services/cv.service';

@Component({
    selector: 'app-cv-preview',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="cv-preview" *ngIf="cv">
      <!-- Header Section -->
      <div class="preview-header">
        <div class="photo-placeholder">
          <span class="initials">{{ getInitials() }}</span>
        </div>
        <div class="header-content">
          <h1 class="name">{{ cv.employeeName || 'Employee Name' }}</h1>
          <p class="title" *ngIf="cv.title">{{ cv.title }}</p>
          <div class="contact-row">
            <span *ngIf="cv.email"><i class="icon">📧</i> {{ cv.email }}</span>
            <span *ngIf="cv.phone"><i class="icon">📞</i> {{ cv.phone }}</span>
            <span *ngIf="cv.location"><i class="icon">📍</i> {{ cv.location }}</span>
          </div>
        </div>
      </div>

      <!-- Summary Section -->
      <section class="preview-section" *ngIf="cv.summary">
        <h2 class="section-title">
          <span class="section-icon">📋</span>
          Professional Summary
        </h2>
        <p class="summary-text">{{ cv.summary }}</p>
      </section>

      <!-- Skills Section -->
      <section class="preview-section" *ngIf="cv.skills.length > 0">
        <h2 class="section-title">
          <span class="section-icon">💡</span>
          Skills & Technologies
        </h2>
        <div class="skills-container">
          <div class="skill-group" *ngFor="let group of groupedSkills">
            <span class="skill-category">{{ group.category }}</span>
            <div class="skill-tags">
              <span class="skill-tag" *ngFor="let skill of group.skills">{{ skill }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Experience Section -->
      <section class="preview-section" *ngIf="cv.experiences.length > 0">
        <h2 class="section-title">
          <span class="section-icon">💼</span>
          Work Experience
        </h2>
        <div class="experience-list">
          <div class="experience-item" *ngFor="let exp of sortedExperiences">
            <div class="experience-header">
              <div class="experience-title">
                <h3 class="position">{{ exp.position }}</h3>
                <span class="company">{{ exp.company }}</span>
              </div>
              <div class="experience-meta">
                <span class="dates">{{ formatDate(exp.startDate) }} - {{ exp.endDate ? formatDate(exp.endDate) : 'Present' }}</span>
                <span class="location" *ngIf="exp.location">{{ exp.location }}</span>
              </div>
            </div>
            <div class="experience-description" *ngIf="exp.description">
              <p *ngFor="let line of getDescriptionLines(exp.description)">• {{ line }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Education Section -->
      <section class="preview-section" *ngIf="cv.educations.length > 0">
        <h2 class="section-title">
          <span class="section-icon">🎓</span>
          Education
        </h2>
        <div class="education-list">
          <div class="education-item" *ngFor="let edu of sortedEducations">
            <div class="education-main">
              <h3 class="degree">{{ edu.degree }}</h3>
              <span class="institution">{{ edu.institution }}</span>
            </div>
            <span class="year" *ngIf="edu.year">{{ edu.year }}</span>
          </div>
        </div>
      </section>

      <!-- Languages Section -->
      <section class="preview-section" *ngIf="cv.languages.length > 0">
        <h2 class="section-title">
          <span class="section-icon">🌐</span>
          Languages
        </h2>
        <div class="languages-container">
          <div class="language-item" *ngFor="let lang of cv.languages">
            <span class="language-name">{{ lang.name }}</span>
            <span class="language-level">{{ lang.level }}</span>
          </div>
        </div>
      </section>
    </div>
  `,
    styles: [`
    .cv-preview {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      max-width: 800px;
      margin: 0 auto;
    }

    /* Header */
    .preview-header {
      background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #8B5CF6 100%);
      color: white;
      padding: 40px;
      display: flex;
      gap: 24px;
      align-items: center;
    }

    .photo-placeholder {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 3px solid rgba(255, 255, 255, 0.4);
    }

    .initials {
      font-size: 32px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .header-content {
      flex: 1;
    }

    .name {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }

    .title {
      margin: 8px 0 0;
      font-size: 16px;
      opacity: 0.9;
    }

    .contact-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-top: 16px;
      font-size: 13px;
      opacity: 0.9;
    }

    .contact-row span {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .icon {
      font-style: normal;
    }

    /* Sections */
    .preview-section {
      padding: 28px 40px;
      border-bottom: 1px solid #E2E8F0;
    }

    .preview-section:last-child {
      border-bottom: none;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 0 0 20px;
      font-size: 18px;
      font-weight: 600;
      color: #1E293B;
    }

    .section-icon {
      font-style: normal;
    }

    /* Summary */
    .summary-text {
      margin: 0;
      color: #475569;
      line-height: 1.7;
      font-size: 14px;
    }

    /* Skills */
    .skills-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .skill-group {
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .skill-category {
      min-width: 100px;
      font-weight: 600;
      font-size: 13px;
      color: #64748B;
      padding-top: 4px;
    }

    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      flex: 1;
    }

    .skill-tag {
      background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%);
      color: #4338CA;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
    }

    /* Experience */
    .experience-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .experience-item {
      position: relative;
      padding-left: 20px;
      border-left: 3px solid #C7D2FE;
    }

    .experience-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 12px;
    }

    .experience-title {
      flex: 1;
    }

    .position {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1E293B;
    }

    .company {
      display: block;
      margin-top: 4px;
      font-size: 14px;
      color: #7C3AED;
      font-weight: 500;
    }

    .experience-meta {
      text-align: right;
      flex-shrink: 0;
    }

    .dates {
      display: block;
      font-size: 13px;
      color: #64748B;
      font-weight: 500;
    }

    .location {
      display: block;
      font-size: 12px;
      color: #94A3B8;
      margin-top: 2px;
    }

    .experience-description {
      color: #475569;
      font-size: 14px;
      line-height: 1.6;
    }

    .experience-description p {
      margin: 4px 0;
    }

    /* Education */
    .education-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .education-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 16px;
      background: #F8FAFC;
      border-radius: 10px;
    }

    .education-main {
      flex: 1;
    }

    .degree {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: #1E293B;
    }

    .institution {
      display: block;
      margin-top: 4px;
      font-size: 14px;
      color: #64748B;
    }

    .year {
      font-size: 13px;
      color: #64748B;
      font-weight: 500;
      background: #E2E8F0;
      padding: 4px 12px;
      border-radius: 16px;
    }

    /* Languages */
    .languages-container {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .language-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 24px;
      background: linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%);
      border-radius: 12px;
      min-width: 100px;
    }

    .language-name {
      font-weight: 600;
      font-size: 14px;
      color: #1E293B;
    }

    .language-level {
      font-size: 12px;
      color: #64748B;
      margin-top: 4px;
    }

    /* Responsive */
    @media (max-width: 600px) {
      .preview-header {
        flex-direction: column;
        text-align: center;
        padding: 32px 24px;
      }

      .contact-row {
        justify-content: center;
      }

      .preview-section {
        padding: 24px;
      }

      .experience-header {
        flex-direction: column;
      }

      .experience-meta {
        text-align: left;
      }

      .skill-group {
        flex-direction: column;
        gap: 8px;
      }
    }
  `]
})
export class CvPreviewComponent {
    @Input() cv: EmployeeCV | null = null;

    get groupedSkills(): { category: string; skills: string[] }[] {
        if (!this.cv) return [];

        const groups = new Map<string, string[]>();
        for (const skill of this.cv.skills) {
            const existing = groups.get(skill.category) || [];
            existing.push(skill.name);
            groups.set(skill.category, existing);
        }

        return Array.from(groups.entries()).map(([category, skills]) => ({ category, skills }));
    }

    get sortedExperiences() {
        if (!this.cv) return [];
        return [...this.cv.experiences].sort((a, b) => a.orderIndex - b.orderIndex);
    }

    get sortedEducations() {
        if (!this.cv) return [];
        return [...this.cv.educations].sort((a, b) => a.orderIndex - b.orderIndex);
    }

    getInitials(): string {
        if (!this.cv?.employeeName) return '?';
        const parts = this.cv.employeeName.split(' ');
        return parts.map((p: string) => p.charAt(0)).slice(0, 2).join('');
    }

    formatDate(date: string): string {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }

    getDescriptionLines(description: string): string[] {
        return description.split('\n').filter(line => line.trim());
    }
}
