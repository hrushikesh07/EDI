
import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EdiError, ErrorType } from '@shared/models';
import { ApiService } from '@core/services/api';
 
@Component({
  selector: 'app-error-recovery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './error-recovery.html',
  styleUrl: './error-recovery.scss',
})
export class ErrorRecoveryComponent implements OnInit {
  private api = inject(ApiService);
 
  errors        = signal<EdiError[]>([]);
  errMetrics    = signal<any>(null);
  activeTab     = signal('all');
  selectedError = signal<EdiError | null>(null);
  fixing        = signal(false);
  progressPct   = signal(0);
  progressLabel = signal('');
  progressVisible = signal(false);
 
  tabs = [
    { label: 'All (64)',   value: 'all'   },
    { label: 'Open',       value: 'open'  },
    { label: 'Auto-fixing',value: 'fixing'},
    { label: 'Resolved',   value: 'fixed' },
  ];
 
  openCount = computed(() => this.errors().filter(e => e.status === 'open' || e.status === 'review_needed').length);
 
  filteredErrors = computed(() => {
    const tab = this.activeTab();
    if (tab === 'all') return this.errors();
    return this.errors().filter(e => e.status === tab);
  });
 
  ngOnInit() {
    this.api.getErrors().subscribe(e => this.errors.set(e));
    this.api.getErrorMetrics().subscribe(m => this.errMetrics.set(m));
  }
 
  showDetail(err: EdiError) { this.selectedError.set(err); }
 
  fixSingle(err: EdiError) {
    this.showDetail(err);
    this.progressVisible.set(true);
    this.progressPct.set(0);
 
    const steps = [
      'Step 1 — Classifying error pattern...',
      'Step 2 — Retrieving partner mapping...',
      'Step 3 — Applying AI correction...',
      'Step 4 — Re-validating EDI schema...',
      'Step 5 — Queueing AS2 retransmission...',
    ];
 
    steps.forEach((label, i) => {
      setTimeout(() => {
        this.progressPct.set((i + 1) * 20);
        this.progressLabel.set(label);
 
        if (i === steps.length - 1) {
          setTimeout(() => {
            // Optimistic UI update
            this.errors.update(list =>
              list.map(e => e.id === err.id ? { ...e, status: 'fixed' as any } : e)
            );
            this.progressLabel.set('✓ Fixed — retransmitting via AS2');
            this.api.autoFixError(err.id).subscribe(res => {
              this.api.getErrorMetrics().subscribe(m => this.errMetrics.set(m));
            });
          }, 400);
        }
      }, i * 700);
    });
  }
 
  autoFixAll() {
    this.fixing.set(true);
    const fixable = this.errors().filter(e =>
      e.auto_fixable && (e.status === 'open')
    );
    fixable.forEach((err, i) => {
      setTimeout(() => this.fixSingle(err), i * 4200);
    });
    setTimeout(() => this.fixing.set(false), fixable.length * 4200 + 500);
  }
 
  errorTypeBadge(type: ErrorType): Record<string, boolean> {
    const map: Record<ErrorType, string> = {
      price_mismatch: 'badge-warning',
      duplicate:      'badge-danger',
      missing_field:  'badge-info',
      sku_mismatch:   'badge-purple',
      schema_error:   'badge-danger',
      auth_failure:   'badge-danger',
    };
    return { [map[type] ?? 'badge-muted']: true };
  }
 
  errorTypeLabel(type: ErrorType): string {
    const map: Record<ErrorType, string> = {
      price_mismatch: 'Price Mismatch',
      duplicate:      'Duplicate',
      missing_field:  'Missing Field',
      sku_mismatch:   'SKU Mismatch',
      schema_error:   'Schema Error',
      auth_failure:   'Auth Failure',
    };
    return map[type] ?? type;
  }
}
 