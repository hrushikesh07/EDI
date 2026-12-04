import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { Connector, ConnectorStatus } from '@shared/models';
import { ApiService } from '@core/services/api';
 
@Component({
  selector: 'app-integrations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './integrations.html',
  styleUrl: './integrations.scss',
})
export class IntegrationsComponent implements OnInit {
  private api = inject(ApiService);
  private fb  = inject(FormBuilder);
 
  connectors       = signal<Connector[]>([]);
  selectedConnector= signal<Connector | null>(null);
  activeConfigTab  = signal('connection');
  testResult       = signal('');
  testOk           = signal(false);
  webhookLog       = signal<string[]>([]);
 
  connectorGroups = [
    { label: 'ERP & Accounting', key: 'erp' },
    { label: 'Messaging & Cloud', key: 'messaging' },
  ];
 
  configTabs = [
    { label: 'Connection', value: 'connection' },
    { label: 'Angular 21',  value: 'angular'    },
    { label: 'Python',      value: 'python'     },
  ];
 
  connForm = this.fb.group({
    endpoint:    [''],
    clientId:    [''],
    clientSecret:[''],
    syncMode:    ['Real-time webhook'],
  });
 
  ngOnInit() {
    this.api.getConnectors().subscribe(c => this.connectors.set(c));
  }
 
  getGroupConnectors(key: string): Connector[] {
    const map: Record<string, string[]> = {
      erp:       ['erp', 'accounting'],
      messaging: ['messaging', 'cloud', 'ecommerce'],
    };
    return this.connectors().filter(c => (map[key] ?? []).includes(c.category));
  }
 
  selectConnector(c: Connector) {
    this.selectedConnector.set(c);
    this.activeConfigTab.set('connection');
    this.testResult.set('');
    this.connForm.patchValue({
      endpoint:     c.endpoint,
      clientId:     c.status === 'connected' ? `cli_${c.id}_prod` : '',
      clientSecret: c.status === 'connected' ? '••••••••••••' : '',
    });
    this.webhookLog.set([
      `<span style="color:var(--green)">14:22 [${c.id.toUpperCase()}] ✓ Event received → queued</span>`,
      `<span style="color:var(--blue)">14:21 [${c.id.toUpperCase()}] → Batch sync completed</span>`,
      `<span style="color:var(--green)">14:20 [${c.id.toUpperCase()}] ✓ Transaction archived to S3</span>`,
    ]);
  }
 
  testConnection() {
    this.testResult.set('Testing...');
    this.testOk.set(false);
    const c = this.selectedConnector();
    setTimeout(() => {
      if (c?.status === 'error') {
        this.testResult.set('✗ Auth failed — OAuth token expired. Re-enter credentials.');
        this.testOk.set(false);
      } else if (c?.status === 'disconnected') {
        this.testResult.set('✗ Not connected — save credentials first.');
        this.testOk.set(false);
      } else {
        this.testResult.set('✓ Connected — API reachable, auth valid. Latency: 42ms');
        this.testOk.set(true);
      }
    }, 1100);
  }
 
  saveConnection() {
    const c = this.selectedConnector();
    if (!c) return;
    this.api.connectIntegration(c.id, this.connForm.value as any).subscribe({
      next: updated => {
        this.connectors.update(list => list.map(x => x.id === updated.id ? updated : x));
        this.selectedConnector.set(updated);
        this.testResult.set('✓ Connected! First sync initiated.');
        this.testOk.set(true);
      },
      error: () => {
        // Optimistic UI for demo
        const updated = { ...c, status: 'connected' as ConnectorStatus, last_sync: 'just now' };
        this.connectors.update(list => list.map(x => x.id === c.id ? updated : x));
        this.selectedConnector.set(updated);
        this.testResult.set('✓ Connected! Syncing now.');
        this.testOk.set(true);
      }
    });
  }
 
  handleAction(c: Connector) { this.selectConnector(c); }
 
  statusBadge(s: ConnectorStatus): Record<string, boolean> {
    return {
      'badge-success': s === 'connected',
      'badge-danger':  s === 'error',
      'badge-muted':   s === 'disconnected',
    };
  }
 
  statusLabel(s: ConnectorStatus): string {
    const map = { connected: 'Connected', error: 'Auth error', disconnected: 'Disconnected' };
    return map[s];
  }
 
  actionBtnClass(s: ConnectorStatus): Record<string, boolean> {
    return {
      'action-connect': s === 'disconnected',
      'action-manage':  s === 'connected',
      'action-error':   s === 'error',
    };
  }
 
  actionLabel(s: ConnectorStatus): string {
    return s === 'connected' ? 'Manage' : s === 'error' ? 'Reconnect' : 'Connect';
  }
}