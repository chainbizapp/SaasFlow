import { Component, Input, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AssetService, AssetAssignment, AssignAssetRequest, ReturnAssetRequest } from '../../../../../core/services/asset.service';

@Component({
   selector: 'app-asset-list',
   standalone: true,
   imports: [CommonModule, FormsModule, TranslateModule],
   template: `
    <div class="space-y-6">
       <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.TITLE' | translate }}</h2>
          <button (click)="openAssignModal()" class="text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg font-medium hover:bg-blue-100 transition-colors">
            + {{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ADD' | translate }}
          </button>
       </div>

       @if (assets().length) {
          <div class="overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.HEADERS.ASSET_ID' | translate }}</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.HEADERS.ITEM' | translate }}</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.HEADERS.SERIAL' | translate }}</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.HEADERS.ASSIGNED_DATE' | translate }}</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.HEADERS.STATUS' | translate }}</th>
                  <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.HEADERS.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                @for (asset of assets(); track asset.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{{ asset.assetId || '-' }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ asset.assetName }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ asset.serialNumber || '-' }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ asset.assignedDate }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [class.bg-green-100]="asset.status === 'Assigned'"
                        [class.text-green-800]="asset.status === 'Assigned'"
                        [class.bg-gray-100]="asset.status === 'Returned'"
                        [class.text-gray-800]="asset.status === 'Returned'"
                        [class.bg-red-100]="asset.status === 'Lost' || asset.status === 'Damaged'"
                        [class.text-red-800]="asset.status === 'Lost' || asset.status === 'Damaged'">
                        {{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.STATUS.' + asset.status.toUpperCase() | translate }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      @if (asset.status === 'Assigned') {
                        <button (click)="openReturnModal(asset)" class="text-indigo-600 hover:text-indigo-900 mr-4">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ACTIONS.RETURN' | translate }}</button>
                      }
                      <button (click)="deleteAsset(asset)" class="text-red-600 hover:text-red-900">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ACTIONS.DELETE' | translate }}</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
       } @else {
          <div class="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
             <i class="bi bi-laptop text-3xl text-gray-300 mb-2 block"></i>
             <p class="text-sm text-gray-500">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.EMPTY' | translate }}</p>
          </div>
       }
    </div>

    <!-- Assign Modal -->
    @if (showAssignModal) {
      <div class="fixed inset-0 z-50 overflow-y-auto">
         <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="showAssignModal = false"></div>
            <div class="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
               <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.TITLE' | translate }}</h3>
                  <form (ngSubmit)="saveAssignment()" class="space-y-4">
                     <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.ASSET_ID_LABEL' | translate }}</label>
                        <input type="text" [(ngModel)]="assignForm.assetId" name="assetId" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm font-mono" placeholder="e.g., AST-001">
                     </div>
                     <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.ITEM_LABEL' | translate }}</label>
                        <input type="text" [(ngModel)]="assignForm.assetName" name="assetName" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                     </div>
                     <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.SERIAL_LABEL' | translate }}</label>
                        <input type="text" [(ngModel)]="assignForm.serialNumber" name="serialNumber" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                     </div>
                     <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.DATE_LABEL' | translate }}</label>
                        <input type="date" [(ngModel)]="assignForm.assignedDate" name="assignedDate" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                     </div>
                     <div class="pt-4 flex justify-end gap-3">
                        <button type="button" (click)="showAssignModal = false" class="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.CANCEL' | translate }}</button>
                        <button type="submit" [disabled]="!assignForm.assetName || !assignForm.assignedDate" class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.ASSIGN_MODAL.CONFIRM' | translate }}</button>
                     </div>
                  </form>
               </div>
            </div>
         </div>
      </div>
    }

    <!-- Return Modal -->
    @if (showReturnModal) {
      <div class="fixed inset-0 z-50 overflow-y-auto">
         <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="showReturnModal = false"></div>
            <div class="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
               <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.RETURN_MODAL.TITLE' | translate }}</h3>
                  <form (ngSubmit)="saveReturn()" class="space-y-4">
                     <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.RETURN_MODAL.DATE_LABEL' | translate }}</label>
                        <input type="date" [(ngModel)]="returnForm.returnDate" name="returnDate" required class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                     </div>
                     <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.RETURN_MODAL.STATUS_LABEL' | translate }}</label>
                        <select [(ngModel)]="returnForm.status" name="status" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                            <option value="Returned">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.STATUS.RETURNED' | translate }}</option>
                            <option value="Lost">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.STATUS.LOST' | translate }}</option>
                            <option value="Damaged">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.STATUS.DAMAGED' | translate }}</option>
                        </select>
                     </div>
                      <div>
                        <label class="block text-xs font-medium text-gray-700 uppercase mb-1">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.RETURN_MODAL.CONDITION_LABEL' | translate }}</label>
                        <textarea [(ngModel)]="returnForm.returnedCondition" name="returnedCondition" rows="3" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"></textarea>
                     </div>
                     <div class="pt-4 flex justify-end gap-3">
                        <button type="button" (click)="showReturnModal = false" class="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.RETURN_MODAL.CANCEL' | translate }}</button>
                        <button type="submit" [disabled]="!returnForm.returnDate" class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">{{ 'HR.EMPLOYEES.PROFILE.TABS.ASSETS.RETURN_MODAL.CONFIRM' | translate }}</button>
                     </div>
                  </form>
               </div>
            </div>
         </div>
      </div>
    }
  `
})
export class AssetListComponent implements OnInit {
   @Input({ required: true }) employeeId!: number;

   private assetService = inject(AssetService);
   private translate = inject(TranslateService); // Inject TranslateService
   assets = signal<AssetAssignment[]>([]);

   showAssignModal = false;
   assignForm: Partial<AssignAssetRequest> = {
      assetName: '',
      serialNumber: '',
      assetId: '',
      assignedDate: new Date().toISOString().split('T')[0]
   };

   showReturnModal = false;
   selectedAssetId: number | null = null;
   returnForm: Partial<ReturnAssetRequest> = {
      returnDate: new Date().toISOString().split('T')[0],
      status: 'Returned',
      returnedCondition: ''
   };

   ngOnInit() {
      this.loadAssets();
   }

   loadAssets() {
      this.assetService.getByEmployee(this.employeeId).subscribe(data => this.assets.set(data));
   }

   openAssignModal() {
      this.assignForm = { assetName: '', serialNumber: '', assetId: '', assignedDate: new Date().toISOString().split('T')[0] };
      this.showAssignModal = true;
   }

   saveAssignment() {
      if (!this.assignForm.assetName || !this.assignForm.assignedDate) return;

      const request: AssignAssetRequest = {
         employeeId: this.employeeId,
         assetName: this.assignForm.assetName,
         serialNumber: this.assignForm.serialNumber,
         assetId: this.assignForm.assetId,
         assignedDate: this.assignForm.assignedDate
      };

      this.assetService.assign(request).subscribe(() => {
         this.showAssignModal = false;
         this.loadAssets();
      });
   }

   openReturnModal(asset: AssetAssignment) {
      this.selectedAssetId = asset.id;
      this.returnForm = { returnDate: new Date().toISOString().split('T')[0], status: 'Returned', returnedCondition: '' };
      this.showReturnModal = true;
   }

   saveReturn() {
      if (!this.selectedAssetId || !this.returnForm.returnDate) return;

      const request: ReturnAssetRequest = {
         returnDate: this.returnForm.returnDate,
         status: this.returnForm.status || 'Returned',
         returnedCondition: this.returnForm.returnedCondition
      };

      this.assetService.returnAsset(this.selectedAssetId, request).subscribe(() => {
         this.showReturnModal = false;
         this.loadAssets();
      });
   }

   deleteAsset(asset: AssetAssignment) {
      if (confirm(this.translate.instant('HR.EMPLOYEES.PROFILE.TABS.ASSETS.DELETE_CONFIRM'))) {
         this.assetService.delete(asset.id).subscribe(() => this.loadAssets());
      }
   }
}
