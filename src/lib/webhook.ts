const HOOK_URL = process.env.MAKE_WEBHOOK_URL ?? "";

export type WebhookEvent =
  | "campaign.created"
  | "campaign.activated"
  | "campaign.paused"
  | "campaign.finished"
  | "config.system_toggled"
  | "config.manual_send"
  | "config.test_send";

export interface WebhookPayload {
  event: WebhookEvent;
  campaignId?: string;
  campaignName?: string;
  userId?: string;
  audienceSize?: number;
  channels?: string[];
  [key: string]: unknown;
}

export async function triggerWebhook(payload: WebhookPayload): Promise<void> {
  if (!HOOK_URL) return;

  try {
    await fetch(HOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, timestamp: new Date().toISOString() }),
    });
  } catch {
    // Webhook failures are non-critical — log and continue
    console.error("[webhook] Failed to trigger Make.com webhook", payload.event);
  }
}
