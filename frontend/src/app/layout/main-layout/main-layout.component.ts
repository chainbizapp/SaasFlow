import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NotificationBadgeComponent } from '../../features/sales/notifications/notification-badge/notification-badge.component';
import { CompanySwitcherComponent } from '../../features/finance/shared/components/company-switcher/company-switcher.component';

@Component({
   selector: 'app-main-layout',
   standalone: true,
   imports: [RouterOutlet, CommonModule, SidebarComponent, NotificationBadgeComponent, CompanySwitcherComponent],
   template: `
    <div class="flex h-screen bg-transparent">
      <!-- Desktop Sidebar -->
      <aside 
        [class.w-64]="!isSidebarCollapsed" 
        [class.w-0]="isSidebarCollapsed" 
        class="hidden md:block transition-all duration-300 ease-in-out bg-white overflow-hidden border-r border-gray-200">
        <div class="w-64">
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
        <header class="h-16 bg-white border-b border-gray-200 flex items-center px-4 sm:px-6 lg:px-8 justify-between">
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
           </div>
        </header>

        <main class="flex-1 overflow-auto p-6">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class MainLayoutComponent {
   isMobileMenuOpen = false;
   isSidebarCollapsed = false;

   toggleSidebar() {
      // On mobile, toggle the drawer
      if (window.innerWidth < 768) {
         this.isMobileMenuOpen = !this.isMobileMenuOpen;
      } else {
         // On desktop, toggle the side menu visibility
         this.isSidebarCollapsed = !this.isSidebarCollapsed;
      }
   }

   toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
   }
}

