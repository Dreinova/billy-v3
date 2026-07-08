"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { useToast } from "@/hooks/use-toast";
import { resolveMediaUrl, maskToken } from "@/lib/utils";
import { saveIntegrationAction, testIntegrationConnectionAction } from "@/app/actions/integrations";
import { Puzzle, CheckCircle2, XCircle, PlugZap } from "lucide-react";
import type { Platform, Integration } from "@/types";

interface IntegrationsListProps {
  platforms: Platform[];
  integrations: Integration[];
}

export function IntegrationsList({ platforms, integrations }: IntegrationsListProps) {
  if (platforms.length === 0) {
    return (
      <Card>
        <p className="text-sm text-grey text-center py-8">
          No hay plataformas de integración disponibles por el momento.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {platforms.map((platform) => (
        <PlatformCard
          key={platform.documentId}
          platform={platform}
          integration={integrations.find((i) => i.platform?.documentId === platform.documentId)}
        />
      ))}
    </div>
  );
}

function PlatformCard({ platform, integration }: { platform: Platform; integration?: Integration }) {
  const [expanded, setExpanded] = useState(!!integration);
  const [isPending, startTransition] = useTransition();
  const [isTesting, startTesting] = useTransition();
  const [testStatus, setTestStatus] = useState<"idle" | "success" | "error">("idle");
  const [editing, setEditing] = useState(!integration);
  const { success, error } = useToast();
  const logoUrl = resolveMediaUrl(platform.logo?.url);
  const fields = platform.credentials_schema?.fields ?? [];

  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const f of fields) initial[f.name] = integration?.data_connection?.[f.name] ?? "";
    return initial;
  });

  const handleTest = () => {
    setTestStatus("idle");
    startTesting(async () => {
      const result = await testIntegrationConnectionAction(platform.name, values);
      if (result.success) {
        setTestStatus("success");
        success("Conexión válida");
      } else {
        setTestStatus("error");
        error(result.error ?? "No se pudo validar la conexión");
      }
    });
  };

  const handleSave = () => {
    startTransition(async () => {
      const result = await saveIntegrationAction(platform.documentId, values, integration?.documentId);
      if (result.success) {
        success(`${platform.name} conectado correctamente`);
        setEditing(false);
      } else {
        error(result.error ?? "Error al guardar");
      }
    });
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-pale-bg flex items-center justify-center shrink-0 overflow-hidden">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="" className="w-full h-full object-contain" />
            ) : (
              <Puzzle size={18} className="text-grey-light" aria-hidden />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-dark truncate">{platform.name}</p>
            {platform.subtitle && <p className="text-xs text-grey truncate">{platform.subtitle}</p>}
          </div>
        </div>
        <Toggle
          checked={expanded}
          onChange={(checked) => { setExpanded(checked); if (checked && integration) setEditing(false); }}
          label={`Activar ${platform.name}`}
        />
      </div>

      {platform.description && (
        <p className="text-xs text-grey mt-3">{platform.description}</p>
      )}

      {expanded && (
        <div className="mt-4 pt-4 border-t border-light/40 space-y-3">
          <p className="text-xs font-semibold text-grey-dark uppercase tracking-wide">
            Credenciales {platform.name}
          </p>

          {fields.length === 0 ? (
            <p className="text-xs text-grey">Esta plataforma no requiere credenciales adicionales.</p>
          ) : (
            fields.map((f) => (
              <Input
                key={f.name}
                label={f.label}
                type={editing ? f.type : "text"}
                value={editing ? values[f.name] : (f.readonly && values[f.name] ? maskToken(values[f.name]) : values[f.name])}
                readOnly={!editing}
                onChange={(e) => {
                  setValues((v) => ({ ...v, [f.name]: e.target.value }));
                  setTestStatus("idle");
                }}
              />
            ))
          )}

          <div className="flex items-center gap-2 pt-1">
            {editing ? (
              <Button size="sm" onClick={handleSave} loading={isPending}>
                {integration ? "Guardar cambios" : "Conectar"}
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                Editar credenciales
              </Button>
            )}

            {fields.length > 0 && (
              <Button size="sm" variant="secondary" onClick={handleTest} loading={isTesting}>
                <PlugZap size={13} className="mr-1.5" aria-hidden />
                Probar conexión
              </Button>
            )}

            {testStatus === "success" && (
              <span className="flex items-center gap-1 text-xs font-medium text-success">
                <CheckCircle2 size={14} aria-hidden /> Válida
              </span>
            )}
            {testStatus === "error" && (
              <span className="flex items-center gap-1 text-xs font-medium text-error">
                <XCircle size={14} aria-hidden /> Inválida
              </span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
