import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { NotificationSettings, AutomationSettings, ApiKey, User } from '@shared/models';
import { ApiService } from '@core/services/api';
 
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class SettingsComponent implements OnInit {
  private api = inject(ApiService);
 
  notifSettings  = signal<any>({});
  autoSettings   = signal<any>({});
  apiKeys        = signal<ApiKey[]>([]);
  teamMembers    = signal<User[]>([]);
  savedToast     = signal(false);
 
  planFeatures = [
    '10,000 transactions / month',
    'Demand forecasting AI',
    '2 ERP integrations',
    'AS2 + SFTP + REST',
    'Partner auto-onboarding',
    'Python ML anomaly engine',
  ];
 
  notifItems = [
    { key: 'email_on_error',   label: 'Email on error',          description: 'Notify team when a transaction fails'        },
    { key: 'slack_alerts',     label: 'Slack alerts',            description: 'Post anomalies to #edi-alerts channel'        },
    { key: 'demand_spike',     label: 'Demand spike warnings',   description: 'Alert when forecast exceeds threshold'        },
    { key: 'auto_fix_confirm', label: 'Auto-fix notifications',  description: 'Confirm when AI auto-corrects errors'         },
    { key: 'weekly_digest',    label: 'Weekly summary digest',   description: 'Transaction report every Monday 8am'          },
  ];
 
  automationItems = [
    { key: 'auto_fix_errors',    label: 'Auto-fix errors',         description: 'Automatically correct fixable EDI errors'   },
    { key: 'block_duplicates',   label: 'Block duplicates',        description: 'Auto-reject duplicate transactions'         },
    { key: 'anomaly_detection',  label: 'Anomaly detection',       description: 'Flag price mismatches automatically'        },
    { key: 'ai_partner_mapping', label: 'AI partner mapping',      description: 'Auto-generate mappings from spec docs'      },
  ];
 
  ngOnInit() {
    this.api.getNotificationSettings().subscribe(s => this.notifSettings.set(s));
    this.api.getAutomationSettings().subscribe(s => this.autoSettings.set(s));
    this.api.getApiKeys().subscribe(k => this.apiKeys.set(k));
    this.api.getTeamMembers().subscribe(m => this.teamMembers.set(m));
  }
 
  toggleNotif(key: string) {
    this.notifSettings.update(s => ({ ...s, [key]: !s[key] }));
  }
 
  toggleAuto(key: string) {
    this.autoSettings.update(s => ({ ...s, [key]: !s[key] }));
  }
 
  saveAll() {
    this.api.updateNotificationSettings(this.notifSettings()).subscribe();
    this.api.updateAutomationSettings(this.autoSettings()).subscribe();
    this.savedToast.set(true);
    setTimeout(() => this.savedToast.set(false), 3000);
  }
 
  copyKey(key: string) { navigator.clipboard.writeText(key).catch(() => {}); }
 
  revokeKey(id: string) {
    this.api.revokeApiKey(id).subscribe(() => {
      this.apiKeys.update(keys => keys.filter(k => k.id !== id));
    });
  }
 
  createApiKey() {
    this.api.createApiKey('New API Key').subscribe(k => this.apiKeys.update(keys => [...keys, k]));
  }
 
  inviteMember() { console.log('Invite dialog'); }
 
  maskedKey(key: string): string {
    return key.slice(0, 12) + '••••••••••••••••••••••••';
  }
 
  initials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }
 
  avatarColor(name: string): string {
    const colors = ['#4F8EF7', '#22C98A', '#F5A623', '#A78BFA'];
    return colors[name.charCodeAt(0) % colors.length];
  }
 
  roleBadge(role: string): Record<string, boolean> {
    return {
      'badge-info':    role === 'admin',
      'badge-success': role === 'editor',
      'badge-muted':   role === 'viewer',
    };
  }
}
