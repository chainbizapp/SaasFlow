import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyService } from '../../../../../core/services/company.service';
import { AuthService } from '../../../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-company-switcher',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="relative" *ngIf="companies.length > 1">
      <button 
        type="button" 
        (click)="toggleOpen()"
        class="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900 focus:outline-none"
      >
        <span>{{ currentCompanyName }}</span>
        <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
        </svg>
      </button>

      <div *ngIf="isOpen" class="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
        <div class="py-1" role="menu" aria-orientation="vertical">
          <button
            *ngFor="let company of companies"
            (click)="switchCompany(company.id)"
            class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
            [class.bg-gray-50]="company.id === currentCompanyId"
            [class.font-semibold]="company.id === currentCompanyId"
            role="menuitem"
          >
            {{ company.name }}
          </button>
        </div>
      </div>
      
       <!-- Backdrop to close -->
       <div *ngIf="isOpen" (click)="isOpen = false" class="fixed inset-0 z-40 bg-transparent cursor-default"></div>
    </div>
    
    <div *ngIf="companies.length <= 1" class="text-sm font-medium text-gray-700">
        {{ currentCompanyName }}
    </div>
  `
})
export class CompanySwitcherComponent implements OnInit {
    private companyService = inject(CompanyService);
    private authService = inject(AuthService);
    private router = inject(Router);

    companies: { id: number, name: string }[] = [];
    currentCompanyId: number = 0;
    currentCompanyName: string = '';
    isOpen = false;

    ngOnInit() {
        this.loadCurrentCompany();
        this.companyService.getAvailableCompanies().subscribe(companies => {
            this.companies = companies;
        });
    }

    loadCurrentCompany() {
        const company = this.authService.getCompany();
        if (company) {
            this.currentCompanyId = company.id;
            this.currentCompanyName = company.name;
        }
    }

    toggleOpen() {
        this.isOpen = !this.isOpen;
    }

    switchCompany(companyId: number) {
        if (companyId === this.currentCompanyId) {
            this.isOpen = false;
            return;
        }

        this.companyService.switchCompany(companyId).subscribe({
            next: (response) => {
                this.authService.updateSession(response);
                this.loadCurrentCompany();
                this.isOpen = false;
                // Reload current route to refresh data
                window.location.reload();
            },
            error: (err) => {
                console.error('Failed to switch company', err);
                alert('Failed to switch company');
            }
        });
    }
}
