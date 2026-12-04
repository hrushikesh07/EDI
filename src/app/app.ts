import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth';
 
interface NavItem {
  label:  string;
  route:  string;
  icon:   string;
  badge?: number;
  section?: string;
}
 
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);

  user       = this.auth.currentUser;
  isAuthPage = computed(() => this.router.url.startsWith('/auth'));

  userInitials = computed(() => {
    const u = this.user();
    if (!u) return 'U';
    return u.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
  });

  navItems: NavItem[] = [
    { section: 'Main', label: 'Dashboard',     route: '/dashboard',      icon: iconDashboard },
    { label: 'Transactions',  route: '/transactions',   icon: iconTransactions, badge: 3 },
    { label: 'Partners',      route: '/partners',       icon: iconPartners },
    { label: 'Documents',     route: '/documents',      icon: iconDocuments },
    { section: 'Intelligence', label: 'AI Insights',   route: '/ai-insights',    icon: iconInsights },
    { label: 'Forecasting',   route: '/forecasting',    icon: iconChart },
    { label: 'Error Recovery',route: '/error-recovery', icon: iconError, badge: 5 },
    { section: 'Config', label: 'Mappings',   route: '/mappings',       icon: iconMappings },
    { label: 'Integrations',  route: '/integrations',   icon: iconIntegrations },
    { label: 'Settings',      route: '/settings',       icon: iconSettings },
  ];

  logout() { this.auth.logout(); this.router.navigate(['/auth']); }
}

// ── SVG icons (inline) ──────────────────────────
const svg = (d: string) =>
  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const iconDashboard     = svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>');
const iconTransactions  = svg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>');
const iconPartners      = svg('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>');
const iconDocuments     = svg('<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>');
const iconInsights      = svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>');
const iconChart         = svg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>');
const iconError         = svg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>');
const iconMappings      = svg('<path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/>');
const iconIntegrations  = svg('<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>');
const iconSettings      = svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>');