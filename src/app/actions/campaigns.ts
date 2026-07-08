"use server";

import { auth } from "@/auth";
import { createCampaign, updateCampaign, deleteCampaign } from "@/lib/billy-sdk";
import { triggerWebhook } from "@/lib/webhook";
import { revalidatePath } from "next/cache";
import type { Campaign, CampaignTone } from "@/types";

export interface CreateCampaignInput {
  name: string;
  description?: string;
  tone: CampaignTone;
  start_date?: string;
  end_date?: string;
  frequency_days?: number;
  send_time?: string;
  audienceDocumentId?: string;
  channelDocumentIds?: string[];
  audienceSize?: number;
}

export async function createCampaignAction(
  input: CreateCampaignInput
): Promise<{ success: boolean; error?: string; campaign?: Campaign }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    const data: Record<string, unknown> = {
      name: input.name,
      description: input.description,
      tone: input.tone,
      status: "draft",
      start_date: input.start_date,
      end_date: input.end_date,
      frequency_days: input.frequency_days,
      send_time: input.send_time,
      userId: documentId,
    };

    if (input.audienceDocumentId) data.audience = input.audienceDocumentId;
    if (input.channelDocumentIds?.length) data.channels = input.channelDocumentIds;

    const campaign = await createCampaign(data as Parameters<typeof createCampaign>[0], jwt);

    await triggerWebhook({
      event: "campaign.created",
      campaignId: campaign.documentId,
      campaignName: campaign.name,
      userId: documentId,
      audienceSize: input.audienceSize,
      channels: input.channelDocumentIds,
    });

    revalidatePath("/campanas");
    return { success: true, campaign };
  } catch {
    return { success: false, error: "Error al crear la campaña" };
  }
}

export interface UpdateCampaignInput {
  name?: string;
  description?: string;
  tone?: CampaignTone;
  start_date?: string;
  end_date?: string;
  frequency_days?: number;
  send_time?: string;
  audienceDocumentId?: string | null;
  channelDocumentIds?: string[];
}

export async function updateCampaignAction(
  campaignDocumentId: string,
  input: UpdateCampaignInput
): Promise<{ success: boolean; error?: string; campaign?: Campaign }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    const data: Record<string, unknown> = {
      name: input.name,
      description: input.description,
      tone: input.tone,
      start_date: input.start_date,
      end_date: input.end_date,
      frequency_days: input.frequency_days,
      send_time: input.send_time,
    };
    if (input.audienceDocumentId !== undefined) data.audience = input.audienceDocumentId;
    if (input.channelDocumentIds) data.channels = input.channelDocumentIds;

    const campaign = await updateCampaign(campaignDocumentId, data as Partial<Campaign>, jwt);
    revalidatePath("/campanas");
    revalidatePath(`/campanas/${campaignDocumentId}`);
    return { success: true, campaign };
  } catch {
    return { success: false, error: "Error al actualizar la campaña" };
  }
}

export async function deleteCampaignAction(
  campaignDocumentId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    await deleteCampaign(campaignDocumentId, jwt);
    revalidatePath("/campanas");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar la campaña" };
  }
}

export async function updateCampaignStatusAction(
  campaignDocumentId: string,
  status: Campaign["status"]
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autorizado" };

  const jwt = (session.user as Record<string, unknown>).jwt as string;
  const documentId = (session.user as Record<string, unknown>).documentId as string;

  try {
    await updateCampaign(campaignDocumentId, { status }, jwt);

    if (status === "active") {
      await triggerWebhook({
        event: "campaign.activated",
        campaignId: campaignDocumentId,
        userId: documentId,
      });
    } else if (status === "paused") {
      await triggerWebhook({
        event: "campaign.paused",
        campaignId: campaignDocumentId,
        userId: documentId,
      });
    }

    revalidatePath("/campanas");
    return { success: true };
  } catch {
    return { success: false, error: "Error al actualizar el estado" };
  }
}
