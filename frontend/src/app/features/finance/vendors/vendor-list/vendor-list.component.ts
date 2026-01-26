import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VendorService, Vendor } from '../../shared/services/vendor.service';

@Component({
  selector: 'app-vendor-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mx-auto px-4 py-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Vendors</h1>
        <a routerLink="/app/finance/vendors/new" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          New Vendor
        </a>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tax ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let vendor of vendors()">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ vendor.companyName }}</div>
                <div class="text-sm text-gray-500">{{ vendor.vendorCode }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ vendor.taxId }}
                <span *ngIf="vendor.branchNumber" class="text-xs text-gray-400">({{ vendor.branchNumber }})</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>{{ vendor.contactName }}</div>
                <div>{{ vendor.contactPhone }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span [class]="vendor.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                      class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                  {{ vendor.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <a [routerLink]="['/app/finance/vendors', vendor.id, 'edit']" class="text-indigo-600 hover:text-indigo-900 mr-4">Edit</a>
              </td>
            </tr>
            <tr *ngIf="vendors().length === 0">
              <td colspan="5" class="px-6 py-4 text-center text-gray-500">No vendors found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class VendorListComponent {
  private vendorService = inject(VendorService);
  vendors = signal<Vendor[]>([]);

  constructor() {
    this.loadVendors();
  }

  loadVendors() {
    this.vendorService.getList().subscribe(data => {
      this.vendors.set(data);
    });
  }
}
