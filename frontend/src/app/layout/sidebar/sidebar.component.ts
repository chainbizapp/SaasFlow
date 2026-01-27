import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CompanyService } from '../../core/services/company.service';
import { environment } from '../../../environments/environment';
import { ChangePasswordModalComponent } from '../../shared/components/change-password-modal/change-password-modal.component';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  exact?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
  collapsed?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, ChangePasswordModalComponent],
  template: `
    <div class="h-full flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      <!-- Company Logo & Name -->
      <div class="p-4 border-b border-gray-100 dark:border-gray-800">
        <div class="flex items-center space-x-3">
          <div *ngIf="companyLogoUrl()" class="flex-shrink-0 h-10 w-10 rounded-lg overflow-hidden bg-gray-100">
            <img [src]="companyLogoUrl()" alt="Company Logo" class="h-full w-full object-contain" />
          </div>
          <div *ngIf="!companyLogoUrl()" class="flex-shrink-0 h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <span class="text-white font-bold text-lg">{{ companyName().charAt(0) }}</span>
          </div>
          <div class="overflow-hidden flex-1">
            <h1 class="text-base font-bold text-gray-900 dark:text-white truncate">{{ companyName() }}</h1>
            <p class="text-xs text-gray-500 dark:text-gray-400" *ngIf="companyName() !== 'SaasFlow'">SaasFlow</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto py-3 px-3">
        @for (section of navSections(); track section.title) {
          <!-- Section Header -->
          <div class="mt-4 first:mt-0">
            <button 
              (click)="toggleSection(section)"
              class="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <span>{{ section.title }}</span>
              <svg 
                class="w-4 h-4 transition-transform" 
                [class.rotate-180]="!section.collapsed"
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
            
            <!-- Section Items -->
            @if (!section.collapsed) {
            <div class="mt-1 space-y-0.5">
              @for (item of section.items; track item.label) {
              <a
                [routerLink]="item.route"
                routerLinkActive="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-l-2 border-blue-600"
                [routerLinkActiveOptions]="{exact: item.exact ?? false}"
                class="flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg transition-all hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white group"
              >
                <span class="mr-3 text-base opacity-70 group-hover:opacity-100">{{ item.icon }}</span>
                <span class="truncate">{{ item.label }}</span>
              </a>
              }
            </div>
            }
          </div>
        }
      </nav>

      <!-- User Profile -->
      <div class="p-3 border-t border-gray-100 dark:border-gray-800">
         <div class="flex items-center cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors" 
              (click)="toggleProfileMenu()" 
              (keydown.enter)="toggleProfileMenu()" 
              tabindex="0" 
              role="button"
              aria-label="User profile menu">
           <div class="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {{ getInitials() }}
           </div>
           <div class="ml-3 overflow-hidden flex-1">
              <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ user()?.fullName || 'User' }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ user()?.jobTitle || user()?.role || 'Employee' }}</p>
           </div>
           <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"/>
           </svg>
         </div>

         <!-- Profile Popover -->
         @if (showProfileMenu()) {
           <div class="absolute bottom-16 left-3 right-3 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-50">
              <button class="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2" (click)="openChangePasswordModal()">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
                </svg>
                Change Password
              </button>
              <div class="h-px bg-gray-100 dark:bg-gray-700 my-1"></div>
              <button class="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2" (click)="logout()">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                </svg>
                Logout
              </button>
           </div>
           <!-- Backdrop -->
           <div class="fixed inset-0 z-40" (click)="showProfileMenu.set(false)" (keydown.escape)="showProfileMenu.set(false)" tabindex="0" role="button" aria-label="Close menu"></div>
         }
      </div>
    </div>

    <!-- Modals -->
    <app-change-password-modal *ngIf="showChangePasswordModal()" (closeModal)="showChangePasswordModal.set(false)"></app-change-password-modal>
  `
})
export class SidebarComponent implements OnInit {
  private authService = inject(AuthService);
  private companyService = inject(CompanyService);

  // Signals for reactive state
  showProfileMenu = signal(false);
  showChangePasswordModal = signal(false);
  user = signal<any>(null);
  companyName = signal('SaasFlow');
  companyLogoUrl = signal<string | null>(null);
  navSections = signal<NavSection[]>([]);

  ngOnInit() {
    this.user.set(this.authService.getUser());
    const company = this.authService.getCompany();
    if (company) {
      this.companyName.set(company.name);
    }
    this.updateNavSections();
    this.loadCompanyDetails();
  }

  loadCompanyDetails() {
    this.companyService.getCompanyDetails().subscribe({
      next: (details) => {
        if (details.logoUrl) {
          this.companyLogoUrl.set(`${environment.apiUrl.replace('/api', '')}${details.logoUrl}`);
        }
        this.companyName.set(details.name);
      },
      error: () => {
        // Ignore errors, just use fallback
      }
    });

    // Subscribe to changes
    this.companyService.companyDetails$.subscribe((details) => {
      if (details) {
        this.companyName.set(details.name);
        if (details.logoUrl) {
          this.companyLogoUrl.set(`${environment.apiUrl.replace('/api', '')}${details.logoUrl}`);
        } else {
          this.companyLogoUrl.set(null);
        }
      }
    });
  }

  updateNavSections() {
    const sections: NavSection[] = [];

    // Main section - available to all users
    sections.push({
      title: 'Main',
      items: [
        { label: 'Leave Requests', route: '/app/dashboard', icon: '📝', exact: true },
        { label: 'Calendar', route: '/app/calendar', icon: '📅' },
        { label: 'Tasks', route: '/app/tasks', icon: '✅' }
      ]
    });

    const currentUser = this.user();
    const role = currentUser?.role || 'Employee';
    const canAccessAdmin = ['Admin', 'CompanyAdmin'].includes(role);
    const canAccessHR = ['Admin', 'CompanyAdmin', 'HRAdmin'].includes(role);
    const canAccessSales = ['Admin', 'CompanyAdmin', 'Sales', 'SalesManager'].includes(role);
    const canAccessFinance = ['Admin', 'CompanyAdmin', 'Finance', 'FinanceManager'].includes(role);

    if (canAccessAdmin) {
      // Admin section
      sections.push({
        title: 'Administration',
        items: [
          { label: 'Team', route: '/app/team', icon: '👥' },
          { label: 'Company', route: '/app/company', icon: '🏢' },
          { label: 'Reports', route: '/app/reports', icon: '📊' }
        ]
      });
    }

    if (canAccessHR) {
      // HR Module
      sections.push({
        title: 'HR Management',
        items: [
          { label: 'Dashboard', route: '/app/hr/dashboard', icon: '🎯', exact: true },
          { label: 'Employees', route: '/app/hr/employees', icon: '👨‍💼' },
          { label: 'Departments', route: '/app/hr/departments', icon: '🏛️' },
          { label: 'Schedules', route: '/app/hr/schedules', icon: '⏰' },
          { label: 'Attendance', route: '/app/hr/attendance', icon: '📋' },
          { label: 'Requests', route: '/app/hr/requests', icon: '📩' },
          { label: 'Org Chart', route: '/app/hr/org-chart', icon: '🌳' }
        ]
      });
    }

    if (canAccessSales) {
      // Sales Module
      sections.push({
        title: 'Sales',
        items: [
          { label: 'Dashboard', route: '/app/sales/dashboard', icon: '📈', exact: true },
          { label: 'Customers', route: '/app/sales/customers', icon: '🤝' },
          { label: 'Quotations', route: '/app/sales/quotations', icon: '📄' },
          { label: 'Projects', route: '/app/sales/projects', icon: '🚀' },
          { label: 'Catalog', route: '/app/sales/catalog', icon: '📦' },
          { label: 'Notifications', route: '/app/sales/notifications', icon: '🔔' }
        ]
      });
    }

    if (canAccessFinance) {
      // Finance Module
      sections.push({
        title: 'Finance',
        items: [
          { label: 'Dashboard', route: '/app/finance/dashboard', icon: '💰', exact: true },
          { label: 'Invoices', route: '/app/finance/invoices', icon: '📑' },
          { label: 'Vendors', route: '/app/finance/vendors', icon: '🏪' },
          { label: 'Bills', route: '/app/finance/bills', icon: '🧾' },
          { label: 'Receipts', route: '/app/finance/receipts', icon: '📥' },
          { label: 'Payment Vouchers', route: '/app/finance/payment-vouchers', icon: '💸' },
          { label: 'Reports', route: '/app/finance/reports', icon: '📊' },
          { label: 'Chart of Accounts', route: '/app/finance/accounts', icon: '📓' }
        ]
      });
    }

    this.navSections.set(sections);
  }

  toggleSection(section: NavSection) {
    section.collapsed = !section.collapsed;
    // Trigger reactivity
    this.navSections.set([...this.navSections()]);
  }

  toggleProfileMenu() {
    this.showProfileMenu.update(v => !v);
  }

  openChangePasswordModal() {
    this.showProfileMenu.set(false);
    this.showChangePasswordModal.set(true);
  }

  logout() {
    this.authService.logout();
  }

  getInitials(): string {
    const currentUser = this.user();
    if (!currentUser?.fullName) return 'U';
    return currentUser.fullName
      .split(' ')
      .map((n: string) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
}
