/* ── Strapi base ───────────────────────────────────────────── */
export interface StrapiMeta {
  pagination: {
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
  };
}

export interface StrapiResponse<T> {
  data: T;
  meta: StrapiMeta;
}

export interface StrapiItem<T> {
  id: number;
  documentId: string;
  attributes: T;
}

/* ── Auth ─────────────────────────────────────────────────── */
export interface StrapiUser {
  id: number;
  documentId: string;
  name: string;
  email: string;
  balance: string;   // stored as string in Strapi schema
  nit?: string;
  razon_social?: string;
  plan: {
    id: number;
    name: string;
    documentId: string;
  } | null;
  billy_configuration?: BillyConfig;
}

export interface AuthSession {
  user: StrapiUser;
  jwt: string;
}

/* ── Strapi media ─────────────────────────────────────────── */
export interface StrapiMedia {
  id: number;
  documentId?: string;
  url: string;
  name?: string;
  mime?: string;
}

/* ── Billy Config ─────────────────────────────────────────── */
export interface TonoCanales {
  email?: boolean;
  sms?: boolean;
  whatsapp?: boolean;
}

/** Fields/operators mirror V2's configuration.php tone-condition builder (js/main.js). */
export type ToneFilterField = "etapa" | "dias_mora" | "cobros_historicos" | "monto" | "cliente";
export type ToneFilterOperator = "equal" | "not_equal" | "greater_than" | "less_than";

export interface ToneFilterCondition {
  campo: ToneFilterField;
  operator: ToneFilterOperator;
  valor: string;
}

/** Outer array = OR groups, inner array = AND conditions within a group. */
export type ToneFilterGroup = ToneFilterCondition[];

export interface Tono {
  canales?: TonoCanales;
  active?: boolean;
  filters?: ToneFilterGroup[];
  notas?: string;
}

export interface BillyConfig {
  id: number;
  documentId: string;
  link_pago?: string;
  frecuencia_cobros?: string;
  canal_correo?: string;
  canal_sms?: string;
  link_drive?: string;
  client_type?: boolean;
  start_date?: string;
  test_email?: string;
  test_phone?: string;
  test_whatsapp?: string;
  copymessage?: boolean;
  fee_collection?: string;
  billy_active?: boolean;
  avatar_billy?: StrapiMedia | null;
  cabecera_correo?: StrapiMedia | null;
  firma_correo?: StrapiMedia | null;
  /** Strapi "blocks" rich text — an array of block nodes. */
  plantilla_correo?: unknown;
  tonos?: {
    amigable?: Tono;
    formal?: Tono;
    exigente?: Tono;
    con_plantilla?: Tono;
  };
}

/* ── Client (Deudor) ──────────────────────────────────────── */
export interface Client {
  id: number;
  documentId: string;
  name: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

/* ── Etapa ────────────────────────────────────────────────── */
export interface Etapa {
  id: number;
  documentId: string;
  name: string;
}

/* ── Invoice ──────────────────────────────────────────────── */
export interface Invoice {
  id: number;
  documentId: string;
  number: string;
  amount: number;
  due_date: string;
  etapa?: Etapa;
  days_outstanding?: number;
  collection_fees?: number;
  client?: Client;
  status: "recuperada" | "parcial" | "pendiente";
  createdAt: string;
  updatedAt: string;
}

/* ── Campaign ─────────────────────────────────────────────── */
export type CampaignStatus = "draft" | "active" | "paused" | "finished";
export type CampaignTone = "formal" | "amigable" | "exigente";

export interface Campaign {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  tone: string;
  status: CampaignStatus;
  start_date?: string;
  end_date?: string;
  frequency_days?: number;
  send_time?: string;
  audience?: Audience;
  channels?: Channel[];
  createdAt: string;
  updatedAt: string;
}

/* ── Audience ─────────────────────────────────────────────── */
export type AudienceFilterField =
  | "debtAmount"
  | "daysUnpaid"
  | "overdueAmount"
  | "totalPurchases"
  | "lastPurchaseDate";

export type AudienceFilterOperator = "gt" | "lt" | "eq" | "gte" | "lte" | "between";

export interface AudienceFilter {
  field: AudienceFilterField;
  operator: AudienceFilterOperator;
  value: string;
  value_to?: string;
  logic?: "and" | "or";
}

export interface Audience {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  status?: "draft" | "active" | "archived";
  client_count_cache?: number;
  total_debt_cache?: number;
  filters?: AudienceFilter[];
  createdAt: string;
  updatedAt: string;
}

/* ── Channel ──────────────────────────────────────────────── */
export interface Channel {
  id: number;
  documentId: string;
  name: string;
  icon?: string;
}

/* ── Record (cobro enviado) ───────────────────────────────── */
export interface CobrosRecord {
  id: number;
  documentId: string;
  /** Populated by Strapi as a Channel object when using deep populate. */
  channel: Channel | string;
  date: string;
  cm_id?: string;
  message?: string;
  /** Populated with client and etapa when using deep populate. */
  invoice?: Invoice;
}

/** Safely extract the channel name whether it's a Channel object or a plain string. */
export function channelName(ch: Channel | string | null | undefined): string {
  if (!ch) return "—";
  if (typeof ch === "string") return ch;
  return ch.name;
}

/* ── Dashboard stats ──────────────────────────────────────── */
export interface DashboardStats {
  totalRecords: number;
  monthRecords: number;
  balance: number;
  isPlanUnlimited: boolean;
  recordsByChannel: Record<string, number>;
}

/* ── UI types ─────────────────────────────────────────────── */
export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

export type SortDirection = "asc" | "desc";

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface FilterParams {
  search?: string;
  stage?: string;
  clientId?: string;
  from?: string;
  to?: string;
  channelName?: string;
  clientEmail?: string;
  invoiceNumber?: string;
  amountMin?: number;
  amountMax?: number;
}

export interface InvoiceFilterParams {
  search?: string;
  status?: Invoice["status"];
  clientId?: string;
  from?: string;
  to?: string;
}

/* ── Platform / Integration ──────────────────────────────────── */
export interface CredentialField {
  name: string;
  label: string;
  type: "text" | "password";
  readonly?: boolean;
}

export interface Platform {
  id: number;
  documentId: string;
  name: string;
  subtitle?: string;
  description?: string;
  logo?: StrapiMedia | null;
  credentials_schema?: { fields: CredentialField[] };
  active: boolean;
  apiLink?: string;
  order?: number;
}

export interface Integration {
  id: number;
  documentId: string;
  platform: Platform;
  data_connection: Record<string, string>;
}

/* ── FAQ ──────────────────────────────────────────────────── */
export interface Faq {
  id: number;
  documentId: string;
  Pregunta: string;
  Respuesta: string;
}

/* ── Notification ─────────────────────────────────────────── */
export type NotificationStatus = "unread" | "read" | "dismissed";

export interface Notification {
  id: number;
  documentId: string;
  title: string;
  message?: string;
  status: NotificationStatus;
  expiration_date?: string;
  createdAt: string;
}

/* ── Plan / Credit (read-only display, no payment processing) ─ */
export interface Plan {
  id: number;
  documentId: string;
  name: string;
  unit?: string;
  price: number;
  credits: number;
  link?: string;
  isSuscription?: boolean;
}

export interface Credit {
  id: number;
  documentId: string;
  amount: number;
  expiration_date: string;
  status: boolean;
  createdAt: string;
}

export interface Transaction {
  id: number;
  documentId: string;
  reference?: string;
  status?: string;
  amount?: string;
  createdAt: string;
}
