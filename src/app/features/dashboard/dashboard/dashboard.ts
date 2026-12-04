import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';
import {
  DashboardMetrics, TransactionVolume, TypeBreakdown,
  Transaction, Insight
} from '@shared/models';
import { ApiService } from '@core/services/api';
import { TimeAgoPipe } from '@shared/pipes';
 
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, TimeAgoPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  private api  = inject(ApiService);
  private subs = new Subscription();
 
  metrics     = signal<DashboardMetrics | null>(null);
  volumeData  = signal<TransactionVolume[]>([]);
  breakdown   = signal<TypeBreakdown[]>([]);
  recentTxn   = signal<Transaction[]>([]);
  insights    = signal<Insight[]>([]);
  activePeriod= signal('7');
 
  periods = [
    { label: 'Today', value: '1' },
    { label: '7 days', value: '7' },
    { label: '30 days', value: '30' },
  ];
 
  totalTxn = () => {
    const b = this.breakdown();
    const total = b.reduce((s, x) => s + x.count, 0);
    return total > 1000 ? (total / 1000).toFixed(1) + 'k' : total;
  };
 
  donutSegments = () => {
    const b   = this.breakdown();
    const tot = b.reduce((s, x) => s + x.count, 0);
    if (!tot) return [];
    const circ = 2 * Math.PI * 44;
    let offset = 0;
    return b.map(item => {
      const pct  = item.count / tot;
      const dash = `${(pct * circ).toFixed(1)} ${circ}`;
      const off  = -offset;
      offset    += pct * circ;
      return { ...item, dash, offset: off };
    });
  };
 
  scale(val: number, max: number): number {
    const maxVal = 1500;
    return Math.round((val / maxVal) * max);
  }
 
  statusBadge(status: string): Record<string, boolean> {
    return {
      'badge-success': status === 'success',
      'badge-danger' : status === 'error',
      'badge-warning': status === 'warning',
      'badge-info'   : status === 'processing',
    };
  }
 
  ngOnInit() {
    this.loadAll();
    // Poll every 30 seconds for live updates
    this.subs.add(
      interval(30_000).pipe(startWith(0)).subscribe(() => this.loadAll())
    );
  }
 
  loadAll() {
    this.api.getDashboardMetrics().subscribe(m => this.metrics.set(m));
    this.api.getTransactionVolume(+this.activePeriod()).subscribe(v => this.volumeData.set(v));
    this.api.getTypeBreakdown().subscribe(b => this.breakdown.set(b));
    this.api.getRecentTransactions().subscribe(t => this.recentTxn.set(t));
    this.api.getLiveInsights().subscribe(i => this.insights.set(i));
  }
 
  ngOnDestroy() { this.subs.unsubscribe(); }
}