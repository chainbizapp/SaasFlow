import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditService, AuditLog } from '../../../../../core/services/audit.service';

@Component({
    selector: 'app-audit-log',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="mt-8 border-t border-gray-100 pt-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-6">System Audit Logs</h3>
      <div class="flow-root">
        <ul role="list" class="-mb-8">
          @for (log of logs(); track log.id; let last = $last) {
            <li>
              <div class="relative pb-8">
                @if (!last) {
                  <span class="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                }
                <div class="relative flex space-x-3">
                  <div>
                    <span class="h-8 w-8 rounded-full bg-gray-400 flex items-center justify-center ring-8 ring-white">
                      <i class="bi bi-activity text-white text-sm"></i>
                    </span>
                  </div>
                  <div class="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <p class="text-sm text-gray-500">
                        <span class="font-medium text-gray-900">{{ log.action }}</span> 
                        by user #{{ log.userId }}
                      </p>
                      <div class="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded border border-gray-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                        {{ formatChanges(log.changes) }}
                      </div>
                    </div>
                    <div class="whitespace-nowrap text-right text-sm text-gray-500">
                      <time [dateTime]="log.timestamp">{{ log.timestamp | date:'medium' }}</time>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          } @empty {
             <li class="text-sm text-gray-500 italic">No audit logs found.</li>
          }
        </ul>
      </div>
    </div>
  `
})
export class AuditLogComponent implements OnInit {
    @Input() entityName = 'Employee';
    @Input() entityId: number | null = null;

    private auditService = inject(AuditService);
    logs = signal<AuditLog[]>([]);

    ngOnInit() {
        this.loadLogs();
    }

    loadLogs() {
        if (!this.entityId) return;
        this.auditService.getLogs(this.entityName, this.entityId.toString()).subscribe(data => {
            // Sort desc
            this.logs.set(data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        });
    }

    formatChanges(changes: string): string {
        try {
            if (!changes) return '';
            const obj = JSON.parse(changes);
            // Format as "Key: Value" lines
            // Or just JSON
            return JSON.stringify(obj, null, 2).replace(/"/g, '').replace(/{|}/g, '').trim();
            // Simple format. Or keep JSON
        } catch {
            return changes;
        }
    }
}
