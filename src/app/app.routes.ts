import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () => import('./features/auth/login/login').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./layout.component').then(m => m.LayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard').then(m => m.DashboardComponent),
        title: 'Dashboard — EDIFlow AI'
      },
      {
        path: 'transactions',
        loadComponent: () => import('./features/transactions/transactions/transactions').then(m => m.TransactionsComponent),
        title: 'Transactions — EDIFlow AI'
      },
      {
        path: 'partners',
        loadComponent: () => import('./features/partners/partners.component').then(m => m.PartnersComponent),
        title: 'Partners — EDIFlow AI'
      },
      {
        path: 'documents',
        loadComponent: () => import('./features/documents/documents/documents').then(m => m.DocumentsComponent),
        title: 'Documents — EDIFlow AI'
      },
      {
        path: 'ai-insights',
        loadComponent: () => import('./features/ai-insights/ai-insights/ai-insights').then(m => m.AiInsightsComponent),
        title: 'AI Insights — EDIFlow AI'
      },
      {
        path: 'forecasting',
        loadComponent: () => import('./features/ai-insights/ai-insights/ai-insights').then(m => m.AiInsightsComponent),
        title: 'Forecasting — EDIFlow AI'
      },
      {
        path: 'error-recovery',
        loadComponent: () => import('./features/error-recovery/error-recovery/error-recovery').then(m => m.ErrorRecoveryComponent),
        title: 'Error Recovery — EDIFlow AI'
      },
      {
        path: 'mappings',
        loadComponent: () => import('./features/mappings/mappings.component').then(m => m.MappingsComponent),
        title: 'Mappings — EDIFlow AI'
      },
      {
        path: 'integrations',
        loadComponent: () => import('./features/integrations/integrations/integrations').then(m => m.IntegrationsComponent),
        title: 'Integrations — EDIFlow AI'
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings/settings').then(m => m.SettingsComponent),
        title: 'Settings — EDIFlow AI'
      }
    ]
  },
  { path: '**', redirectTo: '' }
];