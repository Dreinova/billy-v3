"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useConfirm } from "@/hooks/use-confirm";
import { useToast } from "@/hooks/use-toast";
import { updateCampaignAction, updateCampaignStatusAction, deleteCampaignAction } from "@/app/actions/campaigns";
import { formatDate, cn } from "@/lib/utils";
import { ArrowLeft, Edit3, X, CheckCircle2, Trash2, Pause, Play, Square } from "lucide-react";
import type { Campaign, CampaignStatus, CampaignTone, Audience, Channel } from "@/types";

const STATUS_VARIANT: Record<CampaignStatus, "success" | "warning" | "default" | "info"> = {
  active: "success", paused: "warning", finished: "default", draft: "info",
};
const STATUS_LABELS: Record<CampaignStatus, string> = {
  active: "Activa", paused: "Pausada", finished: "Finalizada", draft: "Borrador",
};

const TONES: { key: CampaignTone; label: string; emoji: string }[] = [
  { key: "amigable", label: "Amigable", emoji: "😊" },
  { key: "formal",   label: "Formal",   emoji: "💼" },
  { key: "exigente", label: "Exigente", emoji: "⚡" },
];

interface CampaignDetailProps {
  campaign: Campaign;
  audiences: Audience[];
  channels: Channel[];
}

export function CampaignDetail({ campaign, audiences, channels }: CampaignDetailProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { confirm, dialogProps } = useConfirm();
  const { success, error } = useToast();

  const [name, setName] = useState(campaign.name);
  const [description, setDescription] = useState(campaign.description ?? "");
  const [tone, setTone] = useState<CampaignTone>((campaign.tone as CampaignTone) ?? "amigable");
  const [startDate, setStartDate] = useState(campaign.start_date?.slice(0, 10) ?? "");
  const [endDate, setEndDate] = useState(campaign.end_date?.slice(0, 10) ?? "");
  const [frequencyDays, setFrequencyDays] = useState(campaign.frequency_days ?? 7);
  const [sendTime, setSendTime] = useState(campaign.send_time?.slice(0, 5) ?? "09:00");
  const [audienceId, setAudienceId] = useState(campaign.audience?.documentId ?? "");
  const [selectedChannels, setSelectedChannels] = useState<string[]>(
    campaign.channels?.map((c) => c.documentId) ?? []
  );

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateCampaignAction(campaign.documentId, {
        name, description: description || undefined, tone,
        start_date: startDate || undefined, end_date: endDate || undefined,
        frequency_days: frequencyDays, send_time: sendTime,
        audienceDocumentId: audienceId || null,
        channelDocumentIds: selectedChannels,
      });
      if (result.success) {
        success("Campaña actualizada");
        setEditing(false);
        router.refresh();
      } else {
        error(result.error ?? "Error al guardar");
      }
    });
  };

  const changeStatus = (status: CampaignStatus) => {
    startTransition(async () => {
      const result = await updateCampaignStatusAction(campaign.documentId, status);
      if (result.success) {
        success(`Campaña ${STATUS_LABELS[status].toLowerCase()}`);
        router.refresh();
      } else {
        error(result.error ?? "Error al actualizar el estado");
      }
    });
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: "Eliminar campaña",
      message: `¿Seguro que quieres eliminar "${campaign.name}"? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      variant: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const result = await deleteCampaignAction(campaign.documentId);
      if (result.success) {
        success("Campaña eliminada");
        router.push("/campanas");
      } else {
        error(result.error ?? "Error al eliminar la campaña");
      }
    });
  };

  const toggleChannel = (id: string) => {
    setSelectedChannels((cur) => (cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id]));
  };

  return (
    <>
      <Link href="/campanas" className="flex items-center gap-1.5 text-sm text-grey hover:text-dark transition-colors w-fit">
        <ArrowLeft size={14} aria-hidden />
        Volver a campañas
      </Link>

      <Card>
        <div className="flex items-start justify-between mb-5 gap-3">
          <div className="min-w-0">
            {editing ? (
              <Input value={name} onChange={(e) => setName(e.target.value)} className="text-lg font-bold" />
            ) : (
              <h1 className="text-xl font-bold text-dark truncate">{campaign.name}</h1>
            )}
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={STATUS_VARIANT[campaign.status]}>{STATUS_LABELS[campaign.status]}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setEditing(!editing)}
              className="flex items-center gap-1.5 text-xs text-grey hover:text-dark transition-colors"
            >
              {editing ? <X size={14} aria-hidden /> : <Edit3 size={14} aria-hidden />}
              {editing ? "Cancelar" : "Editar"}
            </button>
          </div>
        </div>

        {/* Status actions */}
        {!editing && campaign.status !== "finished" && (
          <div className="flex flex-wrap gap-2 mb-5">
            {campaign.status === "draft" && (
              <Button size="sm" onClick={() => changeStatus("active")} loading={isPending}>
                <Play size={14} className="mr-1.5" aria-hidden /> Activar campaña
              </Button>
            )}
            {campaign.status === "active" && (
              <Button size="sm" variant="secondary" onClick={() => changeStatus("paused")} loading={isPending}>
                <Pause size={14} className="mr-1.5" aria-hidden /> Pausar
              </Button>
            )}
            {campaign.status === "paused" && (
              <Button size="sm" onClick={() => changeStatus("active")} loading={isPending}>
                <Play size={14} className="mr-1.5" aria-hidden /> Reanudar
              </Button>
            )}
            {(campaign.status === "active" || campaign.status === "paused") && (
              <Button size="sm" variant="outline" onClick={() => changeStatus("finished")} loading={isPending}>
                <Square size={14} className="mr-1.5" aria-hidden /> Finalizar
              </Button>
            )}
            <Button size="sm" variant="danger" onClick={handleDelete} loading={isPending}>
              <Trash2 size={14} className="mr-1.5" aria-hidden /> Eliminar
            </Button>
          </div>
        )}

        {editing ? (
          <div className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-semibold text-grey-dark mb-1">Descripción</label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
            </div>

            <div>
              <label className="block text-sm font-semibold text-grey-dark mb-2">Tono</label>
              <div className="grid grid-cols-3 gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTone(t.key)}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-sm font-semibold transition-all",
                      tone === t.key
                        ? "border-primary bg-primary-light text-primary"
                        : "border-light text-grey-dark hover:border-primary/40"
                    )}
                  >
                    <span aria-hidden>{t.emoji}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Fecha de inicio" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <Input label="Fecha de fin" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Frecuencia (días)"
                type="number" min={1} max={30}
                value={frequencyDays}
                onChange={(e) => setFrequencyDays(Number(e.target.value))}
              />
              <Input label="Hora de envío" type="time" value={sendTime} onChange={(e) => setSendTime(e.target.value)} />
            </div>

            <Select label="Audiencia" value={audienceId} onChange={(e) => setAudienceId(e.target.value)}>
              <option value="">Sin audiencia específica</option>
              {audiences.map((a) => (
                <option key={a.documentId} value={a.documentId}>{a.name}</option>
              ))}
            </Select>

            <div>
              <label className="block text-sm font-semibold text-grey-dark mb-2">Canales</label>
              <div className="flex flex-wrap gap-2">
                {channels.map((ch) => (
                  <button
                    key={ch.documentId}
                    type="button"
                    onClick={() => toggleChannel(ch.documentId)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all",
                      selectedChannels.includes(ch.documentId)
                        ? "border-primary bg-primary-light text-primary"
                        : "border-light text-grey-dark hover:border-primary/40"
                    )}
                  >
                    {ch.name}
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={handleSave} loading={isPending}>
              <CheckCircle2 size={15} aria-hidden className="mr-1.5" />
              Guardar cambios
            </Button>
          </div>
        ) : (
          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {campaign.description && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Descripción</dt>
                <dd className="text-dark mt-0.5">{campaign.description}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Tono</dt>
              <dd className="text-dark mt-0.5 capitalize">{campaign.tone}</dd>
            </div>
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Audiencia</dt>
              <dd className="text-dark mt-0.5">{campaign.audience?.name ?? "Sin audiencia específica"}</dd>
            </div>
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Canales</dt>
              <dd className="mt-0.5 flex flex-wrap gap-1">
                {campaign.channels?.length
                  ? campaign.channels.map((c) => <Badge key={c.id} variant="info">{c.name}</Badge>)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Frecuencia</dt>
              <dd className="text-dark mt-0.5">Cada {campaign.frequency_days ?? "—"} días · {campaign.send_time?.slice(0, 5) ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Fecha de inicio</dt>
              <dd className="text-dark mt-0.5">{campaign.start_date ? formatDate(campaign.start_date) : "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-grey font-semibold uppercase tracking-wide">Fecha de fin</dt>
              <dd className="text-dark mt-0.5">{campaign.end_date ? formatDate(campaign.end_date) : "—"}</dd>
            </div>
          </dl>
        )}
      </Card>

      <ConfirmDialog {...dialogProps} loading={isPending} />
    </>
  );
}
