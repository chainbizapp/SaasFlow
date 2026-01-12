import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CompanyService, CompanyDetails } from '../../core/services/company.service';
import { environment } from '../../../environments/environment';
import { ChangePasswordModalComponent } from '../../shared/components/change-password-modal/change-password-modal.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, ChangePasswordModalComponent],
  template: `
    <div class="h-full flex flex-col bg-white border-r border-gray-200">
      <!-- Company Logo & Name -->
      <div class="p-6">
        <div class="flex items-center space-x-3">
          <div *ngIf="companyLogoUrl" class="flex-shrink-0 h-10 w-10 rounded-lg overflow-hidden">
            <img [src]="companyLogoUrl" alt="Company Logo" class="h-full w-full object-contain" />
          </div>
          <div *ngIf="!companyLogoUrl" class="flex-shrink-0 h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <span class="text-white font-bold text-lg">{{ companyName.charAt(0) }}</span>
          </div>
          <div class="overflow-hidden">
            <h1 class="text-lg font-bold text-gray-900 truncate">{{ companyName }}</h1>
            <p class="text-xs text-gray-500" *ngIf="companyName !== 'LeaveFlow'">LeaveFlow</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-4 space-y-1">
        @for (item of navItems; track item.label) {
          <a
            [routerLink]="item.route"
            routerLinkActive="bg-blue-50 text-blue-700"
            [routerLinkActiveOptions]="{exact: item.exact}"
            class="flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg group transition-colors hover:bg-gray-50 hover:text-gray-900"
          >
            <span class="mr-3 text-lg opacity-70">{{ item.icon }}</span>
            {{ item.label }}
          </a>
        }
      </nav>

      <!-- User Profile (FR-011) -->
      <div class="p-4 border-t border-gray-200 relative">
         <div class="flex items-center cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors" 
              (click)="toggleProfileMenu()" 
              (keydown.enter)="toggleProfileMenu()" 
              tabindex="0" 
              role="button"
              aria-label="User profile menu">
            <div class="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0">
               {{ getInitials() }}
            </div>
            <div class="ml-3 overflow-hidden">
               <p class="text-sm font-medium text-gray-900 truncate">{{ user?.fullName || 'User' }}</p>
               <p class="text-xs text-gray-500 truncate">{{ user?.jobTitle || user?.role || 'Employee' }}</p>
            </div>
            <span class="ml-auto text-gray-400">⋮</span>
         </div>

         <!-- Popover -->
         @if (showProfileMenu) {
            <div class="absolute bottom-full left-4 w-56 mb-2 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50">
               <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" (click)="openChangePasswordModal()">Change Password</button>
               <div class="h-px bg-gray-100 my-1"></div>
               <button class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50" (click)="logout()">Logout</button>
            </div>
         }
         <!-- Backdrop for closing popover -->
         @if (showProfileMenu) {
            <div class="fixed inset-0 z-40" (click)="showProfileMenu = false" (keydown.escape)="showProfileMenu = false" tabindex="0" role="button" aria-label="Close menu"></div>
         }
      </div>
    </div>

    <!-- Modals -->
    <app-change-password-modal *ngIf="showChangePasswordModal" (closeModal)="showChangePasswordModal = false"></app-change-password-modal>
  `
})
export class SidebarComponent implements OnInit {
  private authService = inject(AuthService);
  private companyService = inject(CompanyService);

  showProfileMenu = false;
  showChangePasswordModal = false;
  user: any = null;
  companyName = 'LeaveFlow';
  companyLogoUrl: string | null = null;

  navItems: any[] = [];

  ngOnInit() {
    this.user = this.authService.getUser();
    const company = this.authService.getCompany();
    if (company) {
      this.companyName = company.name;
    }
    this.updateNavItems();
    this.loadCompanyDetails();
  }

  loadCompanyDetails() {
    this.companyService.getCompanyDetails().subscribe({
      next: (details) => {
        if (details.logoUrl) {
          this.companyLogoUrl = `${environment.apiUrl.replace('/api', '')}${details.logoUrl}`;
        }
        this.companyName = details.name;
      },
      error: () => {
        // Ignore errors, just use fallback
      }
    });

    // Subscribe to changes
    this.companyService.companyDetails$.subscribe((details) => {
      if (details) {
        this.companyName = details.name;
        if (details.logoUrl) {
          this.companyLogoUrl = `${environment.apiUrl.replace('/api', '')}${details.logoUrl}`;
        } else {
          this.companyLogoUrl = null;
        }
      }
    });
  }

  updateNavItems() {
    // Base items - available to all users
    const items = [
      { label: 'Leave Requests', route: '/dashboard', icon: '📝', exact: true },
      { label: 'Calendar', route: '/calendar', icon: '📅', exact: false },
    ];

    if (this.user?.role === 'Admin') {
      items.push({ label: 'Team', route: '/team', icon: '👥', exact: false });
      items.push({ label: 'Company', route: '/company', icon: '🏢', exact: false });
      items.push({ label: 'Reports', route: '/reports', icon: '📊', exact: false });
    }

    this.navItems = items;
  }

  toggleProfileMenu() {
    this.showProfileMenu = !this.showProfileMenu;
  }

  openChangePasswordModal() {
    this.showProfileMenu = false;
    this.showChangePasswordModal = true;
  }

  logout() {
    this.authService.logout();
  }

  getInitials(): string {
    if (!this.user?.fullName) return 'U';
    return this.user.fullName
      .split(' ')
      .map((n: string) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
}
