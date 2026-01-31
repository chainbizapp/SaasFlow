import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NotificationBadgeComponent } from '../../features/sales/notifications/notification-badge/notification-badge.component';
import { CompanySwitcherComponent } from '../../features/finance/shared/components/company-switcher/company-switcher.component';
import { AuthService } from '../../core/services/auth.service';
import { ChangePasswordModalComponent } from '../../shared/components/change-password-modal/change-password-modal.component';
import { LanguageSwitcherComponent } from '../../shared/components/language-switcher/language-switcher.component';

@Component({
   selector: 'app-main-layout',
   standalone: true,
   imports: [RouterOutlet, CommonModule, SidebarComponent, NotificationBadgeComponent, CompanySwitcherComponent, ChangePasswordModalComponent, LanguageSwitcherComponent],
   template: `
    <div class="flex h-screen bg-transparent">
      <!-- Desktop Sidebar -->
      <aside 
        [class.w-64]="!isSidebarCollapsed" 
        [class.w-0]="isSidebarCollapsed" 
        class="hidden md:block transition-all duration-300 ease-in-out bg-white overflow-hidden border-r border-gray-200">
        <div class="w-64 h-full">
           <app-sidebar></app-sidebar>
        </div>
      </aside>

      <!-- Mobile Sidebar (Drawer) -->
      @if (isMobileMenuOpen) {
        <div class="relative z-50 md:hidden" role="dialog" aria-modal="true">
           <!-- Backdrop -->
           <div class="fixed inset-0 bg-gray-900/80 transition-opacity" (click)="toggleMobileMenu()" (keydown.enter)="toggleMobileMenu()" tabindex="0" role="button" aria-label="Close sidebar"></div>
           
           <!-- Sidebar Panel -->
           <div class="fixed inset-0 flex">
              <div class="relative flex w-full max-w-xs flex-1 flex-col bg-white pt-5 pb-4">
                 <div class="absolute top-0 right-0 -mr-12 pt-2">
                    <button type="button" class="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white" (click)="toggleMobileMenu()">
                       <span class="sr-only">Close sidebar</span>
                       <span class="text-white text-2xl">✕</span>
                    </button>
                 </div>
                 <app-sidebar></app-sidebar>
              </div>
           </div>
        </div>
      }

      <!-- Main Content -->
      <div class="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <header class="h-16 bg-white border-b border-gray-200 flex items-center px-4 sm:px-6 lg:px-8 justify-between z-20">
           <div class="flex items-center">
              <button type="button" class="-ml-2 mr-4 p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors" (click)="toggleSidebar()">
                 <span class="sr-only">Toggle sidebar</span>
                 <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                 </svg>
              </button>
              <h1 class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-500">SaasFlow</h1>
           </div>
           
           <!-- Header Actions -->
           <div class="flex items-center gap-4">
               <app-company-switcher></app-company-switcher>
              <div class="h-6 w-px bg-gray-200"></div>
              <app-notification-badge></app-notification-badge>
              <app-language-switcher></app-language-switcher>
              
              <!-- User Profile Dropdown -->
              <div class="relative">
                 <button 
                    class="flex items-center gap-3 p-1.5 rounded-full hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    (click)="toggleProfileMenu()">
                    <div class="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                       {{ getInitials() }}
                    </div>
                    <div class="hidden md:block text-left">
                       <p class="text-sm font-semibold text-gray-900 leading-none">{{ user()?.fullName || 'User' }}</p>
                       <p class="text-xs text-gray-500 mt-1">{{ user()?.jobTitle || user()?.role || 'Employee' }}</p>
                    </div>
                    <svg class="w-4 h-4 text-gray-400 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                 </button>

                 <!-- Profile Menu -->
                 @if (showProfileMenu()) {
                    <div class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 ring-1 ring-black ring-opacity-5 z-50 animate-fade-in-up">
                       <div class="px-4 py-2 border-b border-gray-100 md:hidden">
                          <p class="text-sm font-semibold text-gray-900">{{ user()?.fullName || 'User' }}</p>
                          <p class="text-xs text-gray-500">{{ user()?.jobTitle || user()?.role || 'Employee' }}</p>
                       </div>
                       
                       <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 group" (click)="openChangePasswordModal()">
                          <svg class="w-4 h-4 text-gray-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
                          </svg>
                          Change Password
                       </button>
                       
                       <div class="h-px bg-gray-50 my-1"></div>
                       
                       <button class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 group" (click)="logout()">
                          <svg class="w-4 h-4 text-red-400 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                          </svg>
                          Logout
                       </button>
                    </div>
                    <!-- Backdrop for menu -->
                    <div class="fixed inset-0 z-40 bg-transparent" (click)="showProfileMenu.set(false)"></div>
                 }
              </div>
           </div>
        </header>

        <main class="flex-1 overflow-auto p-6">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
    
    <app-change-password-modal *ngIf="showChangePasswordModal()" (closeModal)="showChangePasswordModal.set(false)"></app-change-password-modal>
  `
})
export class MainLayoutComponent implements OnInit {
   private authService = inject(AuthService);

   isMobileMenuOpen = false;
   isSidebarCollapsed = false;

   // User Profile Logic
   showProfileMenu = signal(false);
   showChangePasswordModal = signal(false);
   user = signal<any>(null);

   ngOnInit() {
      this.user.set(this.authService.getUser());
   }

   toggleSidebar() {
      if (window.innerWidth < 768) {
         this.isMobileMenuOpen = !this.isMobileMenuOpen;
      } else {
         this.isSidebarCollapsed = !this.isSidebarCollapsed;
      }
   }

   toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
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

