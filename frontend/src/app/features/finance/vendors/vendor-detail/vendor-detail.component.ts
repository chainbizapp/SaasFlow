import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { VendorService, Vendor } from '../../shared/services/vendor.service';

@Component({
    selector: 'app-vendor-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <div class="p-6 max-w-4xl mx-auto" *ngIf="vendor() as v">
      <!-- Header -->
      <div class="flex justify-between items-start mb-6">
        <div>
           <div class="flex items-center gap-3 mb-1">
             <h1 class="text-2xl font-bold text-gray-900">{{ v.companyName }}</h1>
             <span *ngIf="!v.isActive" class="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">Inactive</span>
           </div>
           <p class="text-sm text-gray-500">
             Code: {{ v.vendorCode || '-' }}
           </p>
        </div>
        
        <div class="flex gap-2">
           <button routerLink="../" class="px-3 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm">Back</button>
           <button [routerLink]="['edit']" class="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Edit</button>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg overflow-hidden divide-y divide-gray-200">
         <!-- Main Info -->
         <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
               <h3 class="text-sm font-medium text-gray-500 mb-4">Company Details</h3>
               <dl class="space-y-3">
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Tax ID</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.taxId || '-' }}</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Branch</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.branchNumber || '-' }}</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Address</dt>
                     <dd class="text-sm text-gray-900 col-span-2 whitespace-pre-line">{{ v.address || '-' }}</dd>
                  </div>
               </dl>
            </div>

            <div>
               <h3 class="text-sm font-medium text-gray-500 mb-4">Contact Information</h3>
               <dl class="space-y-3">
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Contact Name</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.contactName || '-' }}</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Phone</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.contactPhone || '-' }}</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Email</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.contactEmail || '-' }}</dd>
                  </div>
               </dl>
            </div>
         </div>

         <!-- Financial Info -->
         <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
               <h3 class="text-sm font-medium text-gray-500 mb-4">Financial Settings</h3>
               <dl class="space-y-3">
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Payment Terms</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.paymentTermsDays }} Days</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Default WHT</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.defaultWhtType }}</dd>
                  </div>
               </dl>
            </div>

            <div>
               <h3 class="text-sm font-medium text-gray-500 mb-4">Bank Information</h3>
               <dl class="space-y-3">
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Bank Name</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.bankName || '-' }}</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Account Name</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.bankAccountName || '-' }}</dd>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                     <dt class="text-sm text-gray-500">Account No.</dt>
                     <dd class="text-sm text-gray-900 col-span-2">{{ v.bankAccountNumber || '-' }}</dd>
                  </div>
               </dl>
            </div>
         </div>
      </div>
    </div>
  `
})
export class VendorDetailComponent {
    private route = inject(ActivatedRoute);
    private vendorService = inject(VendorService);
    vendor = signal<Vendor | null>(null);

    constructor() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadVendor(parseInt(id));
        }
    }

    loadVendor(id: number) {
        this.vendorService.getById(id).subscribe(data => this.vendor.set(data));
    }
}
