import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DashboardMetrics, TransactionVolume, TypeBreakdown,
  Transaction, Partner, Document, Insight, ForecastPoint,
  SupplierRisk, EdiError, Connector, ApiResponse, PaginatedResponse,
  NotificationSettings, AutomationSettings, ApiKey, User
} from '@shared/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http   = inject(HttpClient);
  private base   = environment.apiUrl;

  // ── Dashboard ──────────────────────────────────
  getDashboardMetrics(): Observable<DashboardMetrics> {
    return this.http.get<DashboardMetrics>(`${this.base}/dashboard/metrics`);
  }
  getTransactionVolume(days = 7): Observable<TransactionVolume[]> {
    return this.http.get<TransactionVolume[]>(`${this.base}/dashboard/volume?days=${days}`);
  }
  getTypeBreakdown(): Observable<TypeBreakdown[]> {
    return this.http.get<TypeBreakdown[]>(`${this.base}/dashboard/breakdown`);
  }
  getRecentTransactions(limit = 8): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.base}/dashboard/recent?limit=${limit}`);
  }
  getLiveInsights(): Observable<Insight[]> {
    return this.http.get<Insight[]>(`${this.base}/dashboard/insights`);
  }

  // ── Transactions ──────────────────────────────
  getTransactions(page = 1, size = 20, status?: string): Observable<PaginatedResponse<Transaction>> {
    let p = new HttpParams().set('page', page).set('size', size);
    if (status) p = p.set('status', status);
    return this.http.get<PaginatedResponse<Transaction>>(`${this.base}/transactions`, { params: p });
  }
  getTransaction(id: string): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.base}/transactions/${id}`);
  }

  // ── Partners ──────────────────────────────────
  getPartners(): Observable<Partner[]> {
    return this.http.get<Partner[]>(`${this.base}/partners`);
  }
  getPartner(id: string): Observable<Partner> {
    return this.http.get<Partner>(`${this.base}/partners/${id}`);
  }
  createPartner(body: Partial<Partner>): Observable<Partner> {
    return this.http.post<Partner>(`${this.base}/partners`, body);
  }
  generateMapping(partnerId: string, fileId: string): Observable<ApiResponse<{mapping: Record<string, string>}>> {
    return this.http.post<ApiResponse<{mapping: Record<string, string>}>>(`${this.base}/partners/${partnerId}/generate-mapping`, { file_id: fileId });
  }

  // ── Documents ────────────────────────────────
  getDocuments(): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.base}/documents`);
  }
  uploadDocument(file: File, partnerId: string): Observable<Document> {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('partner_id', partnerId);
    return this.http.post<Document>(`${this.base}/documents/upload`, fd);
  }
  processDocument(id: string): Observable<Document> {
    return this.http.post<Document>(`${this.base}/documents/${id}/process`, {});
  }

  // ── AI Insights ───────────────────────────────
  getInsights(): Observable<Insight[]> {
    return this.http.get<Insight[]>(`${this.base}/insights`);
  }
  getForecastData(skuId: string): Observable<ForecastPoint[]> {
    return this.http.get<ForecastPoint[]>(`${this.base}/insights/forecast/${skuId}`);
  }
  getSupplierRisks(): Observable<SupplierRisk[]> {
    return this.http.get<SupplierRisk[]>(`${this.base}/insights/supplier-risk`);
  }

  // ── Error Recovery ────────────────────────────
  getErrors(status?: string): Observable<EdiError[]> {
    const p = status ? new HttpParams().set('status', status) : new HttpParams();
    return this.http.get<EdiError[]>(`${this.base}/errors`, { params: p });
  }
  getErrorMetrics(): Observable<{ open: number; fixing: number; fixed_today: number; retransmitted: number; value_saved: number }> {
    return this.http.get<any>(`${this.base}/errors/metrics`);
  }
  autoFixError(id: string): Observable<ApiResponse<EdiError>> {
    return this.http.post<ApiResponse<EdiError>>(`${this.base}/errors/${id}/auto-fix`, {});
  }
  autoFixAll(): Observable<ApiResponse<{ fixed: number; failed: number }>> {
    return this.http.post<ApiResponse<{ fixed: number; failed: number }>>(`${this.base}/errors/auto-fix-all`, {});
  }

  // ── Integrations ──────────────────────────────
  getConnectors(): Observable<Connector[]> {
    return this.http.get<Connector[]>(`${this.base}/integrations`);
  }
  connectIntegration(id: string, credentials: Record<string, string>): Observable<Connector> {
    return this.http.post<Connector>(`${this.base}/integrations/${id}/connect`, credentials);
  }
  disconnectIntegration(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/integrations/${id}/connect`);
  }
  testIntegration(id: string): Observable<ApiResponse<{ latency_ms: number }>> {
    return this.http.post<ApiResponse<{ latency_ms: number }>>(`${this.base}/integrations/${id}/test`, {});
  }

  // ── Settings ──────────────────────────────────
  getNotificationSettings(): Observable<NotificationSettings> {
    return this.http.get<NotificationSettings>(`${this.base}/settings/notifications`);
  }
  updateNotificationSettings(body: NotificationSettings): Observable<NotificationSettings> {
    return this.http.put<NotificationSettings>(`${this.base}/settings/notifications`, body);
  }
  getAutomationSettings(): Observable<AutomationSettings> {
    return this.http.get<AutomationSettings>(`${this.base}/settings/automation`);
  }
  updateAutomationSettings(body: AutomationSettings): Observable<AutomationSettings> {
    return this.http.put<AutomationSettings>(`${this.base}/settings/automation`, body);
  }
  getApiKeys(): Observable<ApiKey[]> {
    return this.http.get<ApiKey[]>(`${this.base}/settings/api-keys`);
  }
  createApiKey(name: string): Observable<ApiKey> {
    return this.http.post<ApiKey>(`${this.base}/settings/api-keys`, { name });
  }
  revokeApiKey(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/settings/api-keys/${id}`);
  }
  getTeamMembers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/settings/team`);
  }
  inviteTeamMember(email: string, role: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.base}/settings/team/invite`, { email, role });
  }
}