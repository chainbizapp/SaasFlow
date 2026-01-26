import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Project } from '../../../../core/models/sales/project.model';

@Component({
    selector: 'app-project-card',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './project-card.component.html'
})
export class ProjectCardComponent {
    @Input({ required: true }) project!: Project;

    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            maximumFractionDigits: 0
        }).format(amount);
    }

    getDaysRemaining(endDate?: string): number | null {
        if (!endDate) return null;
        const end = new Date(endDate);
        const now = new Date();
        const diff = end.getTime() - now.getTime();
        return Math.ceil(diff / (1000 * 3600 * 24));
    }

    getTags(): string[] {
        if (!this.project.tags) return [];
        try {
            return JSON.parse(this.project.tags);
        } catch {
            return this.project.tags.split(',').map(t => t.trim());
        }
    }
}
