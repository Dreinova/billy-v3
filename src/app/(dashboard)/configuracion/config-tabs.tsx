"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn, resolveMediaUrl } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { BlocksEditor } from "@/components/ui/blocks-editor";
import { TutorialButton } from "@/components/ui/tutorial-button";
import { ToneFilterBuilder } from "./tone-filter-builder";
import { useToast } from "@/hooks/use-toast";
import { saveConfigAction, uploadConfigImageAction } from "@/app/actions/config";
import type { BillyConfig, Etapa, ToneFilterGroup } from "@/types";
import { Workflow, Link2, Settings, FlaskConical, Image as ImageIcon, Mail } from "lucide-react";

type Tab = "general" | "strategy" | "images" | "email" | "test";

const TABS: { id: Tab; label: string; icon: typeof Settings }[] = [
  { id: "general",  label: "General",              icon: Settings },
  { id: "strategy", label: "Estrategia de cobros", icon: Workflow },
  { id: "images",   label: "Imágenes",             icon: ImageIcon },
  { id: "email",    label: "Plantilla correo",     icon: Mail },
  { id: "test",     label: "Datos de prueba",      icon: FlaskConical },
];

const TONES = [
  { key: "formal" as const,   label: "Formal",    desc: "Tono profesional y serio" },
  { key: "amigable" as const, label: "Amigable",  desc: "Cercano y empático" },
  { key: "exigente" as const, label: "Exigente",  desc: "Firme y directo" },
];

const TEMPLATE_VARIABLES = [
  { key: "{client_name}",              label: "Nombre del deudor" },
  { key: "{client_email}",             label: "Email del deudor" },
  { key: "{invoice_number}",           label: "N° de factura" },
  { key: "{invoice_due_date}",         label: "Fecha de vencimiento" },
  { key: "{invoice_amount}",           label: "Monto de la factura" },
  { key: "{current_date}",             label: "Fecha actual" },
];

interface ConfigTabsProps {
  config: BillyConfig | null;
  jwt: string;
  userId: string;
  initialTab?: string;
  etapas: Etapa[];
}

export function ConfigTabs({ config, jwt: _jwt, userId, initialTab, etapas }: ConfigTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>(
    TABS.some((t) => t.id === initialTab) ? (initialTab as Tab) : "general"
  );
  const [isPending, startTransition] = useTransition();
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const { success, error } = useToast();

  const selectTab = (tab: Tab) => {
    setActiveTab(tab);
    router.replace(`/configuracion?tab=${tab}`, { scroll: false });
  };

  /* ── General ─── */
  const [linkPago, setLinkPago] = useState(config?.link_pago ?? "");
  const [frecuencia, setFrecuencia] = useState(config?.frecuencia_cobros ?? "");
  const [canalCorreo, setCanalCorreo] = useState(config?.canal_correo ?? "");
  const [linkDrive, setLinkDrive] = useState(config?.link_drive ?? "");
  const [clientType, setClientType] = useState(config?.client_type ?? false);
  const [feeCollection, setFeeCollection] = useState(config?.fee_collection ?? "");

  /* ── Tone notes ─── */
  const [formalNotas, setFormalNotas] = useState(config?.tonos?.formal?.notas ?? "");
  const [amigableNotas, setAmigableNotas] = useState(config?.tonos?.amigable?.notas ?? "");
  const [exigenteNotas, setExigenteNotas] = useState(config?.tonos?.exigente?.notas ?? "");

  /* ── Tone active ─── */
  const [formalActive, setFormalActive] = useState(config?.tonos?.formal?.active ?? false);
  const [amigableActive, setAmigableActive] = useState(config?.tonos?.amigable?.active ?? false);
  const [exigenteActive, setExigenteActive] = useState(config?.tonos?.exigente?.active ?? false);

  /* ── Tone conditions ─── */
  const [formalFilters, setFormalFilters] = useState<ToneFilterGroup[]>(config?.tonos?.formal?.filters ?? []);
  const [amigableFilters, setAmigableFilters] = useState<ToneFilterGroup[]>(config?.tonos?.amigable?.filters ?? []);
  const [exigenteFilters, setExigenteFilters] = useState<ToneFilterGroup[]>(config?.tonos?.exigente?.filters ?? []);

  /* ── Test fields ─── */
  const [testEmail, setTestEmail] = useState(config?.test_email ?? "");
  const [testPhone, setTestPhone] = useState(config?.test_phone ?? "");

  /* ── Images ─── */
  const [avatarUrl, setAvatarUrl] = useState(resolveMediaUrl(config?.avatar_billy?.url));
  const [cabeceraUrl, setCabeceraUrl] = useState(resolveMediaUrl(config?.cabecera_correo?.url));
  const [firmaUrl, setFirmaUrl] = useState(resolveMediaUrl(config?.firma_correo?.url));

  /* ── Email template ─── */
  const [templateBlocks, setTemplateBlocks] = useState<unknown[]>(
    Array.isArray(config?.plantilla_correo) ? config.plantilla_correo : []
  );

  const saveGeneral = () => {
    startTransition(async () => {
      const result = await saveConfigAction(config?.documentId, userId, {
        link_pago: linkPago || undefined,
        frecuencia_cobros: frecuencia || undefined,
        canal_correo: canalCorreo || undefined,
        link_drive: linkDrive || undefined,
        client_type: clientType,
        fee_collection: feeCollection || undefined,
      });
      result.success ? success("Configuración guardada") : error(result.error ?? "Error al guardar");
    });
  };

  const saveStrategy = () => {
    startTransition(async () => {
      const result = await saveConfigAction(config?.documentId, userId, {
        tonos: {
          ...config?.tonos,
          formal:   { ...config?.tonos?.formal,   notas: formalNotas,   active: formalActive,   filters: formalFilters },
          amigable: { ...config?.tonos?.amigable, notas: amigableNotas, active: amigableActive, filters: amigableFilters },
          exigente: { ...config?.tonos?.exigente, notas: exigenteNotas, active: exigenteActive, filters: exigenteFilters },
        },
      });
      result.success ? success("Estrategia guardada") : error(result.error ?? "Error al guardar");
    });
  };

  const saveTest = () => {
    startTransition(async () => {
      const result = await saveConfigAction(config?.documentId, userId, {
        test_email: testEmail || undefined,
        test_phone: testPhone || undefined,
      });
      result.success ? success("Datos de prueba guardados") : error(result.error ?? "Error al guardar");
    });
  };

  const saveTemplate = () => {
    startTransition(async () => {
      const result = await saveConfigAction(config?.documentId, userId, {
        plantilla_correo: templateBlocks,
      });
      result.success ? success("Plantilla guardada") : error(result.error ?? "Error al guardar");
    });
  };

  const uploadImage = (field: "avatar_billy" | "cabecera_correo" | "firma_correo", setUrl: (url: string) => void) => (file: File) => {
    setUploadingField(field);
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      const result = await uploadConfigImageAction(field, formData, config?.documentId, userId);
      setUploadingField(null);
      if (result.success && result.media) {
        setUrl(resolveMediaUrl(result.media.url) ?? "");
        success("Imagen actualizada");
      } else {
        error(result.error ?? "Error al subir la imagen");
      }
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      {/* Tab list */}
      <nav className="flex lg:flex-col gap-1 lg:w-52 shrink-0" aria-label="Secciones de configuración">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => selectTab(tab.id)}
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left transition-colors",
              activeTab === tab.id
                ? "bg-primary text-white shadow-sm"
                : "text-grey-dark hover:bg-white hover:text-dark"
            )}
          >
            <tab.icon size={16} aria-hidden />
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Tab panels */}
      <div className="flex-1 min-w-0">
        {activeTab === "general" && (
          <Card>
            <h2 className="text-base font-bold text-dark mb-5">Configuración general</h2>
            <div className="space-y-4 max-w-lg">
              <Input
                label="Link de pago"
                type="url"
                value={linkPago}
                onChange={(e) => setLinkPago(e.target.value)}
                placeholder="https://pay.empresa.com"
                hint="Se incluirá automáticamente en los mensajes de cobro"
              />
              <Input
                label="Correo remitente"
                type="email"
                value={canalCorreo}
                onChange={(e) => setCanalCorreo(e.target.value)}
                placeholder="cobros@empresa.com"
                hint="Correo desde el que Billy envía los mensajes"
              />
              <Input
                label="Frecuencia de cobros"
                value={frecuencia}
                onChange={(e) => setFrecuencia(e.target.value)}
                placeholder="Ej: cada 3 días"
                hint="Frecuencia con la que Billy enviará recordatorios"
              />
              <Input
                label="Honorarios de cobro"
                value={feeCollection}
                onChange={(e) => setFeeCollection(e.target.value)}
                placeholder="Ej: 10%"
                hint="Se suma al monto adeudado en los mensajes de cobro"
              />
              <Input
                label="Link de Excel / Drive"
                type="url"
                value={linkDrive}
                onChange={(e) => setLinkDrive(e.target.value)}
                placeholder="https://drive.google.com/..."
                hint="Enlace de referencia para importar deudores manualmente"
              />
              <div className="flex items-center justify-between rounded-xl border border-light/40 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-dark">La mayoría de mis clientes son empresas</p>
                  <p className="text-xs text-grey">Ajusta el tono y los datos que Billy solicita a tus deudores</p>
                </div>
                <Toggle checked={clientType} onChange={setClientType} label="La mayoría de mis clientes son empresas" />
              </div>
              <Button onClick={saveGeneral} loading={isPending}>
                <Link2 size={14} className="mr-1.5" aria-hidden />
                Guardar cambios
              </Button>
            </div>
          </Card>
        )}

        {activeTab === "strategy" && (
          <Card>
            <h2 className="text-base font-bold text-dark mb-1 flex items-center gap-2">
              Estrategia de cobros
              <TutorialButton src="/tutorials/Tonos.mp4" label="Tutorial de tonos" />
            </h2>
            <p className="text-sm text-grey mb-5">
              Define condiciones para decidir cuándo aplicar cada tono. Las condiciones de un mismo grupo se combinan con &quot;Y&quot;; los grupos entre sí se combinan con &quot;O&quot;.
            </p>
            <div className="space-y-6 max-w-2xl">
              {TONES.map(({ key, label, desc }) => {
                const active  = key === "formal" ? formalActive  : key === "amigable" ? amigableActive  : exigenteActive;
                const setActive = key === "formal" ? setFormalActive : key === "amigable" ? setAmigableActive : setExigenteActive;
                const notas  = key === "formal" ? formalNotas  : key === "amigable" ? amigableNotas  : exigenteNotas;
                const setNotas = key === "formal" ? setFormalNotas : key === "amigable" ? setAmigableNotas : setExigenteNotas;
                const filters = key === "formal" ? formalFilters : key === "amigable" ? amigableFilters : exigenteFilters;
                const setFilters = key === "formal" ? setFormalFilters : key === "amigable" ? setAmigableFilters : setExigenteFilters;
                return (
                  <div key={key} className={cn("p-4 rounded-xl border transition-colors", active ? "border-primary/40 bg-primary-light/20" : "border-light/40")}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-semibold text-dark">{label}</p>
                        <p className="text-xs text-grey">{desc}</p>
                      </div>
                      <Toggle checked={active} onChange={setActive} label={`Activar tono ${label}`} />
                    </div>
                    <textarea
                      rows={3}
                      disabled={!active}
                      className="w-full rounded-lg border border-light hover:border-grey-light focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none px-3 py-2 text-sm text-dark placeholder:text-grey-light transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed mb-4"
                      placeholder={`Notas internas para el tono ${label.toLowerCase()}...`}
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                    />
                    <p className="text-xs font-semibold text-grey-dark uppercase tracking-wide mb-2">
                      Condiciones de aplicación
                    </p>
                    <ToneFilterBuilder
                      groups={filters}
                      onChange={setFilters}
                      etapas={etapas}
                      disabled={!active}
                    />
                  </div>
                );
              })}
              <Button onClick={saveStrategy} loading={isPending}>
                Guardar estrategia
              </Button>
            </div>
          </Card>
        )}

        {activeTab === "images" && (
          <Card>
            <h2 className="text-base font-bold text-dark mb-1">Imágenes</h2>
            <p className="text-sm text-grey mb-5">
              Personaliza las imágenes que Billy usa en los correos de cobro.
            </p>
            <div className="space-y-5 max-w-lg">
              <FileDropzone
                label="Avatar de Billy"
                hint="Se muestra como remitente en los mensajes"
                previewUrl={avatarUrl}
                uploading={isPending && uploadingField === "avatar_billy"}
                onFileSelected={uploadImage("avatar_billy", setAvatarUrl)}
              />
              <FileDropzone
                label="Cabecera de correo"
                hint="Imagen que encabeza el correo de cobro"
                previewUrl={cabeceraUrl}
                uploading={isPending && uploadingField === "cabecera_correo"}
                onFileSelected={uploadImage("cabecera_correo", setCabeceraUrl)}
              />
              <FileDropzone
                label="Firma de correo"
                hint="Imagen de firma al final del correo"
                previewUrl={firmaUrl}
                uploading={isPending && uploadingField === "firma_correo"}
                onFileSelected={uploadImage("firma_correo", setFirmaUrl)}
              />
            </div>
          </Card>
        )}

        {activeTab === "email" && (
          <Card>
            <h2 className="text-base font-bold text-dark mb-1">Plantilla de correo</h2>
            <p className="text-sm text-grey mb-5">
              Este contenido se usa como cuerpo base de los correos de cobro. Usa los botones de la barra para dar formato o insertar variables.
            </p>
            <div className="space-y-3 max-w-2xl">
              <BlocksEditor
                value={templateBlocks}
                onChange={setTemplateBlocks}
                variables={TEMPLATE_VARIABLES}
              />
              <Button onClick={saveTemplate} loading={isPending}>
                Guardar plantilla
              </Button>
            </div>
          </Card>
        )}

        {activeTab === "test" && (
          <Card>
            <h2 className="text-base font-bold text-dark mb-1">Datos de prueba</h2>
            <p className="text-sm text-grey mb-5">
              Contacto al que Billy envía cobros de prueba antes de activar una campaña real.
            </p>
            <div className="space-y-4 max-w-lg">
              <Input
                label="Email de prueba"
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@empresa.com"
              />
              <Input
                label="Teléfono de prueba (SMS / WhatsApp)"
                type="tel"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="+57 300 000 0000"
              />
              <Button onClick={saveTest} loading={isPending}>
                Guardar datos de prueba
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
