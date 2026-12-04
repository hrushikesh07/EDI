/**
 * EDIFlow AI — Complete Type System
 * ============================================================
 * Single source of truth for ALL interfaces, types, enums,
 * and utility types used across the Angular 21 frontend.
 * ============================================================
 */

// ─────────────────────────────────────────────────────────────
// 1. AUTH & USER
// ─────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'editor' | 'viewer';
export type Plan     = 'starter' | 'growth' | 'enterprise';

export interface User {
  id:      string;
  name:    string;
  email:   string;
  role:    UserRole;
  plan:    Plan;
  company: string;
}

export interface LoginRequest {
  email:    string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type:   string;
  user:         User;
}

export interface TokenPayload {
  sub:   string;
  email: string;
  role:  UserRole;
  exp:   number;
}

// ─────────────────────────────────────────────────────────────
// 2. DASHBOARD
// ─────────────────────────────────────────────────────────────

export interface MetricChanges {
  transactions: number;
  success_rate: number;
  errors:       number;
  partners:     number;
}

export interface DashboardMetrics {
  total_transactions: number;
  success_rate:       number;
  errors_flagged:     number;
  active_partners:    number;
  changes:            MetricChanges;
}

export interface TransactionVolume {
  day:      string;
  pos:      number;
  invoices: number;
  asns:     number;
}

export interface TypeBreakdown {
  label: string;
  count: number;
  color: string;
}

export interface PeriodTab {
  label: string;
  value: string;
}

// ─────────────────────────────────────────────────────────────
// 3. TRANSACTIONS
// ─────────────────────────────────────────────────────────────

export type TransactionStatus =
  | 'success' | 'error' | 'warning' | 'processing' | 'pending';

export type EDIDocType =
  | 'EDI 850' | 'EDI 810' | 'EDI 856' | 'EDI 855'
  | 'EDI 997' | 'ORDERS' | 'INVOIC' | 'DESADV' | 'CONTRL' | 'APERAK';

export type TransportProtocol = 'AS2' | 'SFTP' | 'API';
export type Direction         = 'inbound' | 'outbound';

export interface Transaction {
  id:          string;
  partner:     string;
  type:        EDIDocType;
  status:      TransactionStatus;
  created_at:  string;
  updated_at:  string;
  direction:   Direction;
  protocol:    TransportProtocol;
  size_bytes:  number;
  error_count: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page:  number;
  size:  number;
  pages: number;
}

export type PaginatedTransactions = PaginatedResponse<Transaction>;

// ─────────────────────────────────────────────────────────────
// 4. PARTNERS
// ─────────────────────────────────────────────────────────────

export type PartnerType    = 'retailer' | 'supplier' | 'logistics' | 'manufacturer';
export type PartnerStatus  = 'active' | 'onboarding' | 'new' | 'inactive';
export type OnboardingStep = 'complete' | 'ai_map' | 'spec_upload' | 'protocol' | 'testing';
export type EdiStandard    = 'X12' | 'EDIFACT';

export interface Partner {
  id:               string;
  name:             string;
  code:             string;
  type:             PartnerType;
  status:           PartnerStatus;
  edi_standard:     EdiStandard;
  protocol:         TransportProtocol;
  transactions:     number;
  sla_percent:      number;
  last_activity:    string;
  onboarding_step:  OnboardingStep;
  mapping_coverage: number;
  endpoint_url?:    string;
  as2_id?:          string;
}

export interface PartnerCreate {
  name:         string;
  code:         string;
  type:         PartnerType;
  edi_standard: EdiStandard;
  protocol:     TransportProtocol;
}

export type FieldMapping = Record<string, string>;

export interface MappingResult {
  mapping:      FieldMapping;
  coverage_pct: number;
  generated_at: string;
  ai_model:     string;
}

export interface OnboardingStepDef {
  id:          OnboardingStep;
  label:       string;
  description: string;
  completed:   boolean;
}

// ─────────────────────────────────────────────────────────────
// 5. DOCUMENTS
// ─────────────────────────────────────────────────────────────

export type DocumentSource   = 'email' | 'sftp' | 'api' | 'upload';
export type ProcessingStatus =
  | 'uploaded' | 'ocr' | 'extracting' | 'translating' | 'complete' | 'error';

export type AnomalySeverity = 'low' | 'medium' | 'high';
export type FieldStatus     = 'ok' | 'warning' | 'error';

export interface ExtractedField {
  field:       string;
  value:       string;
  edi_segment: string;
  confidence:  number;
  status:      FieldStatus;
}

export interface AnomalyFlag {
  type:     string;
  severity: AnomalySeverity;
  detail:   string;
}

export interface Document {
  id:               string;
  filename:         string;
  source:           DocumentSource;
  status:           ProcessingStatus;
  doc_type:         string;
  confidence:       number;
  partner:          string;
  uploaded_at:      string;
  processed_at:     string | null;
  extracted_fields: ExtractedField[];
  anomaly_flags:    AnomalyFlag[];
}

export interface ProcessingPipelineStep {
  id:           number;
  label:        string;
  description:  string;
  status:       'done' | 'active' | 'waiting';
  duration_ms?: number;
}

// ─────────────────────────────────────────────────────────────
// 6. AI INSIGHTS & FORECASTING
// ─────────────────────────────────────────────────────────────

export type InsightType     = 'anomaly' | 'forecast' | 'onboarding' | 'recovery' | 'risk';
export type InsightSeverity = 'info' | 'warning' | 'critical' | 'success';

export interface Insight {
  id:          string;
  type:        InsightType;
  title:       string;
  description: string;
  severity:    InsightSeverity;
  created_at:  string;
  action:      string;
  metadata:    Record<string, unknown>;
}

export interface ForecastPoint {
  date:        string;
  actual:      number | null;
  forecast:    number;
  lower_bound: number;
  upper_bound: number;
}

export interface SupplierRisk {
  partner_id:   string;
  partner_name: string;
  risk_score:   number;
  late_rate:    number;
  trend:        'improving' | 'stable' | 'deteriorating';
}

export interface InsightSummaryCard {
  type:   string;
  color:  'amber' | 'red' | 'blue' | 'green';
  value:  string;
  desc:   string;
  action: string;
}

export interface ChartXLabel {
  x:    number;
  text: string;
}

// ─────────────────────────────────────────────────────────────
// 7. ERROR RECOVERY
// ─────────────────────────────────────────────────────────────

export type ErrorType =
  | 'price_mismatch' | 'duplicate' | 'missing_field'
  | 'sku_mismatch'   | 'schema_error' | 'auth_failure';

export type ErrorStatus   = 'open' | 'fixing' | 'fixed' | 'blocked' | 'review_needed';
export type ErrorSeverity = 'low'  | 'medium' | 'high'  | 'critical';

export interface EdiError {
  id:             string;
  transaction_id: string;
  partner:        string;
  error_type:     ErrorType;
  detail:         string;
  severity:       ErrorSeverity;
  status:         ErrorStatus;
  created_at:     string;
  fixed_at:       string | null;
  before_edi:     string[];
  after_edi:      string[];
  fix_steps:      string[];
  auto_fixable:   boolean;
  value_at_risk:  number;
}

export interface ErrorMetrics {
  open:          number;
  fixing:        number;
  fixed_today:   number;
  retransmitted: number;
  value_saved:   number;
}

export interface AutoFixResult {
  success:   boolean;
  fixed_at?: string;
  method?:   string;
  reason?:   string;
}

export interface ErrorTab {
  label: string;
  value: string;
}

// ─────────────────────────────────────────────────────────────
// 8. INTEGRATIONS
// ─────────────────────────────────────────────────────────────

export type ConnectorCategory = 'erp' | 'accounting' | 'messaging' | 'cloud' | 'ecommerce';
export type ConnectorStatus   = 'connected' | 'disconnected' | 'error';

export interface Connector {
  id:           string;
  name:         string;
  category:     ConnectorCategory;
  logo_code:    string;
  brand_color:  string;
  status:       ConnectorStatus;
  transactions: string;
  last_sync:    string;
  endpoint:     string;
  angular_code: string;
  python_code:  string;
  description:  string;
}

export interface ConnectorGroup {
  label: string;
  key:   string;
}

export interface ConnectRequest {
  endpoint?:     string;
  clientId?:     string;
  clientSecret?: string;
  syncMode?:     string;
}

export interface TestConnectionResult {
  success:     boolean;
  message:     string;
  latency_ms?: number;
}

export interface ConnectorConfigTab {
  label: string;
  value: 'connection' | 'angular' | 'python';
}

// ─────────────────────────────────────────────────────────────
// 9. SETTINGS
// ─────────────────────────────────────────────────────────────

export interface NotificationSettings {
  email_on_error:   boolean;
  slack_alerts:     boolean;
  demand_spike:     boolean;
  auto_fix_confirm: boolean;
  weekly_digest:    boolean;
}

export interface AutomationSettings {
  auto_fix_errors:    boolean;
  block_duplicates:   boolean;
  anomaly_detection:  boolean;
  ai_partner_mapping: boolean;
}

export type ApiKeyStatus = 'active' | 'revoked';

export interface ApiKey {
  id:         string;
  name:       string;
  key:        string;
  created_at: string;
  last_used:  string;
  status:     ApiKeyStatus;
}

export interface InviteRequest {
  email: string;
  role:  UserRole;
}

export interface SettingItem {
  key:         string;
  label:       string;
  description: string;
}

export interface BillingPlan {
  id:            Plan;
  name:          string;
  price_monthly: number;
  tx_limit:      number;
  features:      string[];
}

// ─────────────────────────────────────────────────────────────
// 10. WEBSOCKET / REAL-TIME
// ─────────────────────────────────────────────────────────────

export type WsEventType =
  | 'connected'
  | 'transaction_created'
  | 'transaction_status_changed'
  | 'anomaly_detected'
  | 'error_fixed'
  | 'insight_generated'
  | 'partner_onboarded'
  | 'forecast_updated';

export interface WsMessage<T = unknown> {
  type:    WsEventType | string;
  payload: T;
}

export interface WsTransactionEvent {
  id:         string;
  partner:    string;
  type:       EDIDocType;
  status:     TransactionStatus;
  created_at: string;
}

export interface WsAnomalyEvent {
  transaction_id: string;
  error_type:     ErrorType;
  severity:       ErrorSeverity;
  detail:         string;
  ts:             string;
}

export interface WsErrorFixedEvent {
  error_id:    string;
  method:      string;
  fixed_at:    string;
  value_saved: number;
}

export interface WsInsightEvent {
  insight_type: InsightType;
  description:  string;
  severity:     InsightSeverity;
  ts:           string;
}

// ─────────────────────────────────────────────────────────────
// 11. NAVIGATION
// ─────────────────────────────────────────────────────────────

export interface NavItem {
  label:    string;
  route:    string;
  icon:     string;
  badge?:   number;
  section?: string;
}

export interface Breadcrumb {
  label:  string;
  route?: string;
}

// ─────────────────────────────────────────────────────────────
// 12. UI COMPONENT TYPES
// ─────────────────────────────────────────────────────────────

export type BadgeVariant  = 'success' | 'danger' | 'warning' | 'info' | 'purple' | 'muted';
export type MetricColor   = 'default' | 'red' | 'green' | 'blue' | 'amber';
export type DialogVariant = 'danger' | 'warning' | 'success' | 'info';
export type ToastType     = 'success' | 'error' | 'warning' | 'info';

export interface TableColumn {
  key:    string;
  label:  string;
  width?: string;
  mono?:  boolean;
  type?:  'text' | 'badge' | 'date' | 'number' | 'actions';
}

export interface SortState {
  key: string;
  dir: 'asc' | 'desc';
}

export interface Toast {
  id:        string;
  message:   string;
  type:      ToastType;
  duration?: number;
}

export interface TabOption {
  label: string;
  value: string;
}

export type UploadFormat =
  | 'PDF' | 'CSV' | 'XLSX' | 'XML' | 'Email (.eml)' | 'EDIFACT' | 'X12';

// ─────────────────────────────────────────────────────────────
// 13. GENERIC API TYPES
// ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data:    T;
  message: string;
  success: boolean;
}

export interface ApiError {
  detail:      string;
  status_code: number;
  errors?:     Record<string, string[]>;
}

export interface HealthCheckResponse {
  status:  'ok' | 'degraded' | 'down';
  service: string;
  version: string;
}

// ─────────────────────────────────────────────────────────────
// 14. UTILITY / MAPPED TYPES
// ─────────────────────────────────────────────────────────────

export type PartialUpdate<T>       = Partial<T> & { id: string };
export type NonNullableFields<T>   = { [K in keyof T]: NonNullable<T[K]> };
export type LoadState              = 'idle' | 'loading' | 'success' | 'error';
export type ColorToken             = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'muted';

export interface FormState<T> {
  value:   T;
  dirty:   boolean;
  valid:   boolean;
  loading: boolean;
  error:   string | null;
}

export interface AsyncState<T> {
  data:   T | null;
  state:  LoadState;
  error?: string;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
}
