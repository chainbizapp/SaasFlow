import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsWidgetComponent } from './components/reports-widget.component';

@Component({
    selector: 'app-reports',
    standalone: true,
    imports: [CommonModule, ReportsWidgetComponent],
    template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-800">Reports</h2>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <app-reports-widget></app-reports-widget>
      </div>
    </div>
  `
})
export class ReportsComponent { }
