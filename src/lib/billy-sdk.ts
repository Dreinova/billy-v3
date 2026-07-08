/**
 * Billy SDK — TypeScript client for the Strapi REST API.
 *
 * Field names verified against B:\repos\gcp-strapi-billy\src\api schemas:
 *  - Login:          POST /billy-user/login  →  { token, user }
 *  - User filter:    filters[billy_user][documentId][$eq]
 *  - Config:         /billy-configurations
 *  - Invoice:        number, amount, status (recuperada|parcial|pendiente), etapa (relation)
 *  - Record:         date, invoice (→client+etapa), channel — NO stage/status/campaign
 *  - Campaign:       status: draft|active|paused|finished
 *  - balance on StrapiUser: stored as string
 */

import type {
  StrapiResponse,
  Client,
  Invoice,
  Campaign,
  Audience,
  CobrosRecord,
  BillyConfig,
  Channel,
  FilterParams,
  InvoiceFilterParams,
  PaginationParams,
  Platform,
  Integration,
  StrapiMedia,
  StrapiUser,
  Credit,
  Faq,
  Plan,
  Notification,
  NotificationStatus,
  Transaction,
} from "@/types";

const BASE_URL = process.env.STRAPI_API_URL ?? "https://billyadmin.oblicua.co/api";
const PAGE_SIZE = 100;

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface QueryOptions {
  method?: HttpMethod;
  body?: unknown;
  jwt?: string;
  next?: NextFetchRequestConfig;
}

async function query<T>(
  endpoint: string,
  // jwt is accepted but intentionally NOT forwarded to Strapi:
  // The V2 PHP SDK never sends Authorization headers — Strapi uses public role permissions.
  { method = "GET", body, next }: QueryOptions = {}
): Promise<T> {
  const headers: HeadersInit = { "Content-Type": "application/json" };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
    next,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText);
    throw new Error(`Billy API error ${res.status}: ${errorText}`);
  }

  return res.json() as Promise<T>;
}

/** Auto-paginates through all pages of a collection endpoint */
async function queryAll<T>(
  endpoint: string,
  filters: Record<string, string> = {},
  jwt?: string
): Promise<T[]> {
  let page = 1;
  let totalPages = 1;
  const results: T[] = [];

  do {
    const params = new URLSearchParams({
      ...filters,
      "pagination[page]": String(page),
      "pagination[pageSize]": String(PAGE_SIZE),
    });

    const res = await query<StrapiResponse<T[]>>(
      `${endpoint}?${params.toString()}`,
      { jwt, next: { revalidate: 30 } }
    );

    results.push(...res.data);
    totalPages = res.meta.pagination.pageCount;
    page++;
  } while (page <= totalPages);

  return results;
}

/* ── Auth ─────────────────────────────────────────────────── */

export interface LoginResult {
  token: string;
  user: {
    id: number;
    documentId: string;
    name: string;
    email: string;
    balance?: string;
    plan?: { id: number; name: string; documentId: string } | null;
  };
}

export async function login(email: string, password: string): Promise<LoginResult> {
  return query<LoginResult>("/billy-user/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
  razon_social: string;
}): Promise<{ user: LoginResult["user"] }> {
  return query<{ user: LoginResult["user"] }>("/billy-user/register", {
    method: "POST",
    body: { ...data, balance: "0" },
  });
}

export async function sendOtp(email: string): Promise<{ message: string }> {
  return query<{ message: string }>("/otp/send", {
    method: "POST",
    body: { email },
  });
}

export async function verifyOtp(email: string, code: string): Promise<{ message: string }> {
  return query<{ message: string }>("/otp/verify", {
    method: "POST",
    body: { email, code },
  });
}

export async function resetPassword(
  email: string,
  otpCode: string,
  newPassword: string
): Promise<{ message: string }> {
  return query<{ message: string }>("/billy-user/reset-password", {
    method: "PUT",
    body: { email, otpCode, newPassword },
  });
}

/* ── Billy Config ─────────────────────────────────────────── */

export async function getBillyConfig(
  userId: string,
  jwt?: string
): Promise<BillyConfig | null> {
  const res = await query<StrapiResponse<BillyConfig[]>>(
    `/billy-configurations?filters[billy_user][documentId][$eq]=${userId}&populate[tonos][populate]=*`,
    { jwt, next: { revalidate: 60 } }
  );
  return res.data?.[0] ?? null;
}

export async function updateBillyConfig(
  configId: string,
  data: Partial<BillyConfig>,
  jwt?: string
): Promise<BillyConfig> {
  const res = await query<{ data: BillyConfig }>(
    `/billy-configurations/${configId}`,
    { method: "PUT", body: { data }, jwt }
  );
  return res.data;
}

export async function createBillyConfig(
  data: Partial<BillyConfig> & { userId: string },
  jwt?: string
): Promise<BillyConfig> {
  const { userId, ...rest } = data;
  const res = await query<{ data: BillyConfig }>("/billy-configurations", {
    method: "POST",
    body: { data: { ...rest, billy_user: userId } },
    jwt,
  });
  return res.data;
}

/* ── Clients ──────────────────────────────────────────────── */

export async function getClients(
  userId: string,
  jwt?: string,
  filters: Record<string, string> = {}
): Promise<Client[]> {
  return queryAll<Client>(
    `/clients`,
    {
      "filters[billy_user][documentId][$eq]": userId,
      sort: "name:asc",
      ...filters,
    },
    jwt
  );
}

export async function getClient(documentId: string, jwt?: string): Promise<Client> {
  const res = await query<{ data: Client }>(`/clients/${documentId}`, { jwt });
  return res.data;
}

export async function createClient(
  data: Partial<Client> & { userId: string },
  jwt?: string
): Promise<Client> {
  const { userId, ...rest } = data;
  const res = await query<{ data: Client }>("/clients", {
    method: "POST",
    body: { data: { ...rest, billy_user: userId } },
    jwt,
  });
  return res.data;
}

export async function updateClient(
  documentId: string,
  data: Partial<Client>,
  jwt?: string
): Promise<Client> {
  const res = await query<{ data: Client }>(`/clients/${documentId}`, {
    method: "PUT",
    body: { data },
    jwt,
  });
  return res.data;
}

export async function deleteClient(documentId: string, jwt?: string): Promise<void> {
  await query(`/clients/${documentId}`, { method: "DELETE", jwt });
}

export async function getTotalClients(userId: string, jwt?: string): Promise<number> {
  const res = await query<StrapiResponse<Client[]>>(
    `/clients?filters[billy_user][documentId][$eq]=${userId}&pagination[pageSize]=1`,
    { jwt, next: { revalidate: 30 } }
  );
  return res.meta.pagination.total;
}

/* ── Invoices ─────────────────────────────────────────────── */

export async function getInvoices(
  userId: string,
  jwt?: string,
  filters: Record<string, string> = {}
): Promise<Invoice[]> {
  return queryAll<Invoice>(
    `/invoices`,
    {
      "filters[client][billy_user][documentId][$eq]": userId,
      "sort": "due_date:asc",
      "populate[client]": "true",
      "populate[etapa]": "true",
      ...filters,
    },
    jwt
  );
}

export async function getTotalInvoices(userId: string, jwt?: string): Promise<number> {
  const res = await query<StrapiResponse<Invoice[]>>(
    `/invoices?filters[client][billy_user][documentId][$eq]=${userId}&pagination[pageSize]=1`,
    { jwt, next: { revalidate: 30 } }
  );
  return res.meta.pagination.total;
}

export async function getInvoicesPaginated(
  userId: string,
  jwt?: string,
  params: InvoiceFilterParams & PaginationParams = {}
): Promise<StrapiResponse<Invoice[]>> {
  const { page = 1, pageSize = 25, search, status, clientId, from, to } = params;

  const qs = new URLSearchParams({
    "filters[client][billy_user][documentId][$eq]": userId,
    "populate[client]": "true",
    "populate[etapa]": "true",
    "pagination[page]": String(page),
    "pagination[pageSize]": String(pageSize),
    "sort[0]": "due_date:asc",
  });

  if (search) qs.set("filters[number][$containsi]", search);
  if (status) qs.set("filters[status][$eq]", status);
  if (clientId) qs.set("filters[client][documentId][$eq]", clientId);
  if (from) qs.set("filters[due_date][$gte]", from);
  if (to) qs.set("filters[due_date][$lte]", to);

  return query<StrapiResponse<Invoice[]>>(`/invoices?${qs.toString()}`, {
    jwt,
    next: { revalidate: 0 },
  });
}

export async function createInvoice(
  data: {
    number: string;
    amount: number;
    due_date: string;
    status?: Invoice["status"];
    clientDocumentId?: string;
    userId: string;
  },
  jwt?: string
): Promise<Invoice> {
  const body: Record<string, unknown> = {
    number: data.number,
    amount: data.amount,
    due_date: data.due_date,
    status: data.status ?? "pendiente",
  };
  if (data.clientDocumentId) body.client = data.clientDocumentId;

  const res = await query<{ data: Invoice }>("/invoices", {
    method: "POST",
    body: { data: body },
    jwt,
  });
  return res.data;
}

export async function getInvoice(documentId: string, jwt?: string): Promise<Invoice> {
  const res = await query<{ data: Invoice }>(
    `/invoices/${documentId}?populate[client]=true&populate[etapa]=true`,
    { jwt }
  );
  return res.data;
}

export async function deleteInvoice(documentId: string, jwt?: string): Promise<void> {
  await query(`/invoices/${documentId}`, { method: "DELETE", jwt });
}

export async function getClientInvoices(
  clientDocumentId: string,
  jwt?: string
): Promise<Invoice[]> {
  return queryAll<Invoice>(
    `/invoices`,
    {
      "filters[client][documentId][$eq]": clientDocumentId,
      "populate[etapa]": "true",
    },
    jwt
  );
}

/* ── Campaigns ────────────────────────────────────────────── */

export async function getCampaigns(userId: string, jwt?: string): Promise<Campaign[]> {
  return queryAll<Campaign>(
    `/campaigns`,
    {
      "filters[billy_user][documentId][$eq]": userId,
      "populate[audience][fields][0]": "name",
      "populate[audience][fields][1]": "client_count_cache",
      "populate[audience][fields][2]": "total_debt_cache",
      "populate[channels][fields][0]": "name",
      "populate[channels][fields][1]": "icon",
      "sort": "createdAt:desc",
    },
    jwt
  );
}

export async function createCampaign(
  data: Partial<Campaign> & { userId: string },
  jwt?: string
): Promise<Campaign> {
  const { userId, ...rest } = data;
  const res = await query<{ data: Campaign }>("/campaigns", {
    method: "POST",
    body: { data: { ...rest, billy_user: userId } },
    jwt,
  });
  return res.data;
}

export async function updateCampaign(
  documentId: string,
  data: Partial<Campaign>,
  jwt?: string
): Promise<Campaign> {
  const res = await query<{ data: Campaign }>(`/campaigns/${documentId}`, {
    method: "PUT",
    body: { data },
    jwt,
  });
  return res.data;
}

export async function getCampaign(documentId: string, jwt?: string): Promise<Campaign> {
  const res = await query<{ data: Campaign }>(
    `/campaigns/${documentId}?populate[audience]=true&populate[channels]=true`,
    { jwt }
  );
  return res.data;
}

export async function deleteCampaign(documentId: string, jwt?: string): Promise<void> {
  await query(`/campaigns/${documentId}`, { method: "DELETE", jwt });
}

/* ── Audiences ────────────────────────────────────────────── */

export async function getAudiences(userId: string, jwt?: string): Promise<Audience[]> {
  return queryAll<Audience>(
    `/audiences`,
    {
      "filters[billy_user][documentId][$eq]": userId,
      "sort": "createdAt:desc",
    },
    jwt
  );
}

export async function createAudience(
  data: Partial<Audience> & { userId: string },
  jwt?: string
): Promise<Audience> {
  const { userId, ...rest } = data;
  const res = await query<{ data: Audience }>("/audiences", {
    method: "POST",
    body: { data: { ...rest, billy_user: userId } },
    jwt,
  });
  return res.data;
}

export async function getAudience(documentId: string, jwt?: string): Promise<Audience> {
  const res = await query<{ data: Audience }>(`/audiences/${documentId}`, { jwt });
  return res.data;
}

export async function updateAudience(
  documentId: string,
  data: Partial<Audience>,
  jwt?: string
): Promise<Audience> {
  const res = await query<{ data: Audience }>(`/audiences/${documentId}`, {
    method: "PUT",
    body: { data },
    jwt,
  });
  return res.data;
}

export async function deleteAudience(documentId: string, jwt?: string): Promise<void> {
  await query(`/audiences/${documentId}`, { method: "DELETE", jwt });
}

/* ── Channels ─────────────────────────────────────────────── */

export async function getChannels(jwt?: string): Promise<Channel[]> {
  return queryAll<Channel>("/channels", { sort: "name:asc" }, jwt);
}

/* ── Records (cobros) ─────────────────────────────────────── */

export async function getRecords(
  userId: string,
  jwt?: string,
  params: FilterParams & PaginationParams = {}
): Promise<StrapiResponse<CobrosRecord[]>> {
  const {
    page = 1, pageSize = 25, search, stage, clientId, from, to,
    channelName: channel, clientEmail, invoiceNumber, amountMin, amountMax,
  } = params;

  const qs = new URLSearchParams({
    "filters[billy_user][documentId][$eq]": userId,
    // Deep populate: invoice → client + etapa, channel
    "populate[invoice][populate][client]": "*",
    "populate[invoice][populate][etapa]": "*",
    "populate[channel]": "*",
    "pagination[page]": String(page),
    "pagination[pageSize]": String(pageSize),
    "sort[0]": "date:desc",
  });

  if (search) qs.set("filters[invoice][client][name][$containsi]", search);
  if (stage) qs.set("filters[invoice][etapa][documentId][$eq]", stage);
  if (clientId) qs.set("filters[invoice][client][documentId][$eq]", clientId);
  if (from) qs.set("filters[date][$gte]", from);
  if (to) qs.set("filters[date][$lte]", to);
  if (channel) qs.set("filters[channel][name][$containsi]", channel);
  if (clientEmail) qs.set("filters[invoice][client][email][$containsi]", clientEmail);
  if (invoiceNumber) qs.set("filters[invoice][number][$containsi]", invoiceNumber);
  if (amountMin != null) qs.set("filters[invoice][amount][$gte]", String(amountMin));
  if (amountMax != null) qs.set("filters[invoice][amount][$lte]", String(amountMax));

  return query<StrapiResponse<CobrosRecord[]>>(`/records?${qs.toString()}`, {
    jwt,
    next: { revalidate: 0 },
  });
}

export async function getTotalRecords(userId: string, jwt?: string): Promise<number> {
  const res = await query<StrapiResponse<CobrosRecord[]>>(
    `/records?filters[billy_user][documentId][$eq]=${userId}&pagination[pageSize]=1`,
    { jwt, next: { revalidate: 30 } }
  );
  return res.meta.pagination.total;
}

export async function getRecordsByChannel(
  userId: string,
  jwt?: string
): Promise<Record<string, number>> {
  const CHANNEL_IDS: Record<string, string> = {
    SMS:      "uusonta79je0zkg69mdrgkpo",
    EMAIL:    "sklj73ak9pjltpmma1teaikj",
    WHATSAPP: "cr0l9c5kygj5ba9pqt264njf",
  };

  const counts: Record<string, number> = {};

  await Promise.all(
    Object.entries(CHANNEL_IDS).map(async ([name, id]) => {
      const res = await query<StrapiResponse<CobrosRecord[]>>(
        `/records?filters[billy_user][documentId][$eq]=${userId}&filters[channel][documentId][$eq]=${id}&pagination[pageSize]=1`,
        { jwt, next: { revalidate: 60 } }
      );
      counts[name] = res.meta.pagination.total;
    })
  );

  return counts;
}

export async function getInvoiceRecords(invoiceDocumentId: string, jwt?: string): Promise<CobrosRecord[]> {
  return queryAll<CobrosRecord>(
    "/records",
    {
      "filters[invoice][documentId][$eq]": invoiceDocumentId,
      "populate[channel]": "*",
      "sort": "date:desc",
    },
    jwt
  );
}

export async function getClientRecords(
  clientDocumentId: string,
  jwt?: string,
  params: PaginationParams = {}
): Promise<StrapiResponse<CobrosRecord[]>> {
  const { page = 1, pageSize = 25 } = params;

  const qs = new URLSearchParams({
    "filters[invoice][client][documentId][$eq]": clientDocumentId,
    "populate[invoice][populate][client]": "*",
    "populate[invoice][populate][etapa]": "*",
    "populate[channel]": "*",
    "pagination[page]": String(page),
    "pagination[pageSize]": String(pageSize),
    "sort[0]": "date:desc",
  });

  return query<StrapiResponse<CobrosRecord[]>>(`/records?${qs.toString()}`, {
    jwt,
    next: { revalidate: 0 },
  });
}

/* ── Etapas ───────────────────────────────────────────────── */

export async function getEtapas(jwt?: string) {
  return queryAll<{ id: number; documentId: string; name: string }>(
    "/etapas",
    { sort: "name:asc" },
    jwt
  );
}

/* ── User profile ─────────────────────────────────────────── */

export async function updateUserProfile(
  userDocumentId: string,
  data: { name?: string; email?: string; nit?: string; razon_social?: string; password?: string },
  jwt?: string
): Promise<{ id: number; name: string; email: string }> {
  const res = await query<{ data: { id: number; name: string; email: string } }>(
    `/billy-users/${userDocumentId}`,
    { method: "PUT", body: { data }, jwt }
  );
  return res.data;
}

export async function getUserProfile(userDocumentId: string, jwt?: string): Promise<StrapiUser> {
  const res = await query<{ data: StrapiUser }>(
    `/billy-users/${userDocumentId}?populate[plan]=true`,
    { jwt }
  );
  return res.data;
}

/* ── Credits (read-only display) ─────────────────────────────── */

export async function getCredits(userId: string, jwt?: string): Promise<Credit[]> {
  return queryAll<Credit>(
    "/credits",
    { "filters[billy_user][documentId][$eq]": userId, sort: "expiration_date:asc" },
    jwt
  );
}

/* ── FAQ ──────────────────────────────────────────────────── */

export async function getFaqs(jwt?: string): Promise<Faq[]> {
  return queryAll<Faq>("/faqs", {}, jwt);
}

/* ── Plans ────────────────────────────────────────────────── */

export async function getPlans(jwt?: string): Promise<Plan[]> {
  return queryAll<Plan>("/plans", { sort: "price:asc" }, jwt);
}

export async function getPlan(documentId: string, jwt?: string): Promise<Plan> {
  const res = await query<{ data: Plan }>(`/plans/${documentId}`, { jwt });
  return res.data;
}

/** Assigns a purchased plan + resets balance to the plan's credit allotment (mirrors V2 plans.php). */
export async function assignPlanToUser(
  userDocumentId: string,
  planDocumentId: string,
  balance: number,
  jwt?: string
): Promise<void> {
  await query(`/billy-users/${userDocumentId}`, {
    method: "PUT",
    body: { data: { plan: planDocumentId, balance: String(balance) } },
    jwt,
  });
}

/* ── Transactions (create — subscription confirmation) ───────── */

export async function createTransaction(
  data: { userId: string; reference: string; status: string; amount: string },
  jwt?: string
): Promise<Transaction> {
  const res = await query<{ data: Transaction }>("/transactions", {
    method: "POST",
    body: {
      data: {
        reference: data.reference,
        status: data.status,
        amount: data.amount,
        billy_user: data.userId,
      },
    },
    jwt,
  });
  return res.data;
}

/* ── Platforms / Integrations ────────────────────────────────── */

export async function getPlatforms(jwt?: string): Promise<Platform[]> {
  return queryAll<Platform>(
    "/platforms",
    { "filters[active][$eq]": "true", sort: "order:asc", populate: "*" },
    jwt
  );
}

export async function getIntegrations(userId: string, jwt?: string): Promise<Integration[]> {
  return queryAll<Integration>(
    "/integrations",
    { "filters[billy_user][documentId][$eq]": userId, populate: "*" },
    jwt
  );
}

export async function createIntegration(
  data: { userId: string; platformId: string; data_connection: Record<string, string> },
  jwt?: string
): Promise<Integration> {
  const res = await query<{ data: Integration }>("/integrations", {
    method: "POST",
    body: {
      data: {
        billy_user: data.userId,
        platform: data.platformId,
        data_connection: data.data_connection,
      },
    },
    jwt,
  });
  return res.data;
}

export async function updateIntegration(
  documentId: string,
  data_connection: Record<string, string>,
  jwt?: string
): Promise<Integration> {
  const res = await query<{ data: Integration }>(`/integrations/${documentId}`, {
    method: "PUT",
    body: { data: { data_connection } },
    jwt,
  });
  return res.data;
}

export async function deleteIntegration(documentId: string, jwt?: string): Promise<void> {
  await query(`/integrations/${documentId}`, { method: "DELETE", jwt });
}

/* ── Media upload (Strapi upload plugin) ─────────────────────── */

export async function uploadMedia(file: File, _jwt?: string): Promise<StrapiMedia> {
  const formData = new FormData();
  formData.append("files", file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText);
    throw new Error(`Billy API error ${res.status}: ${errorText}`);
  }

  const uploaded = (await res.json()) as StrapiMedia[];
  return uploaded[0];
}

/* ── Notifications ────────────────────────────────────────── */

export async function getNotifications(userId: string, jwt?: string): Promise<Notification[]> {
  return queryAll<Notification>(
    "/notifications",
    {
      "filters[billy_user][documentId][$eq]": userId,
      "filters[status][$ne]": "dismissed",
      sort: "createdAt:desc",
    },
    jwt
  );
}

export async function updateNotificationStatus(
  documentId: string,
  status: NotificationStatus,
  jwt?: string
): Promise<Notification> {
  const res = await query<{ data: Notification }>(`/notifications/${documentId}`, {
    method: "PUT",
    body: { data: { status } },
    jwt,
  });
  return res.data;
}

/* ── Credits (create — manual, no payment processing) ────────── */

export async function createCredit(
  data: { userId: string; amount: number; expiration_date: string },
  jwt?: string
): Promise<Credit> {
  const res = await query<{ data: Credit }>("/credits", {
    method: "POST",
    body: {
      data: {
        amount: data.amount,
        expiration_date: data.expiration_date,
        billy_user: data.userId,
        status: true,
      },
    },
    jwt,
  });
  return res.data;
}

/* ── Transactions (read-only display) ────────────────────────── */

export async function getTransactions(userId: string, jwt?: string): Promise<Transaction[]> {
  return queryAll<Transaction>(
    "/transactions",
    { "filters[billy_user][documentId][$eq]": userId, sort: "createdAt:desc" },
    jwt
  );
}
