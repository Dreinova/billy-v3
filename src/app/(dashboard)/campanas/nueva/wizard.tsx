"use client";

import { useReducer } from "react";
import { useRouter } from "next/navigation";
import { Step1Info } from "./steps/step-1-info";
import { Step2Audience } from "./steps/step-2-audience";
import { Step3Channels } from "./steps/step-3-channels";
import { Step4Review } from "./steps/step-4-review";
import { createCampaignAction } from "@/app/actions/campaigns";
import { useToast } from "@/hooks/use-toast";
import type { Audience, Channel, CampaignTone } from "@/types";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── State ─────────────────────────────────────────────────── */

export interface WizardInfo {
  name: string;
  description: string;
  tone: CampaignTone;
  startDate: string;
  endDate: string;
  frequencyDays: number;
  sendTime: string;
}

export interface WizardAudience {
  documentId: string;
  name: string;
  clientsCount: number;
  totalDebt: number;
}

type WizardStatus = "idle" | "submitting" | "success" | "error";

interface WizardState {
  step: 1 | 2 | 3 | 4;
  info: WizardInfo;
  audience: WizardAudience | null;
  channels: string[]; // documentIds
  status: WizardStatus;
  error: string | null;
}

type WizardAction =
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "SET_INFO"; payload: Partial<WizardInfo> }
  | { type: "SET_AUDIENCE"; payload: WizardAudience | null }
  | { type: "TOGGLE_CHANNEL"; payload: string }
  | { type: "SET_STATUS"; payload: WizardStatus; error?: string };

const INITIAL_INFO: WizardInfo = {
  name: "",
  description: "",
  tone: "amigable",
  startDate: "",
  endDate: "",
  frequencyDays: 7,
  sendTime: "09:00",
};

const INITIAL_STATE: WizardState = {
  step: 1,
  info: INITIAL_INFO,
  audience: null,
  channels: [],
  status: "idle",
  error: null,
};

function reducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "NEXT":
      return { ...state, step: Math.min(4, state.step + 1) as WizardState["step"] };
    case "PREV":
      return { ...state, step: Math.max(1, state.step - 1) as WizardState["step"] };
    case "SET_INFO":
      return { ...state, info: { ...state.info, ...action.payload } };
    case "SET_AUDIENCE":
      return { ...state, audience: action.payload };
    case "TOGGLE_CHANNEL":
      return {
        ...state,
        channels: state.channels.includes(action.payload)
          ? state.channels.filter((c) => c !== action.payload)
          : [...state.channels, action.payload],
      };
    case "SET_STATUS":
      return { ...state, status: action.payload, error: action.error ?? null };
    default:
      return state;
  }
}

/* ── Step labels ───────────────────────────────────────────── */

const STEPS = [
  { n: 1, label: "Información" },
  { n: 2, label: "Audiencia" },
  { n: 3, label: "Canales" },
  { n: 4, label: "Revisión" },
] as const;

/* ── Component ─────────────────────────────────────────────── */

interface CampaignWizardProps {
  audiences: Audience[];
  channels: Channel[];
}

export function CampaignWizard({ audiences, channels }: CampaignWizardProps) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const router = useRouter();
  const { success, error } = useToast();

  const handleSubmit = async () => {
    dispatch({ type: "SET_STATUS", payload: "submitting" });

    const result = await createCampaignAction({
      name: state.info.name,
      description: state.info.description || undefined,
      tone: state.info.tone,
      start_date: state.info.startDate || undefined,
      end_date: state.info.endDate || undefined,
      frequency_days: state.info.frequencyDays,
      send_time: state.info.sendTime,
      audienceDocumentId: state.audience?.documentId,
      channelDocumentIds: state.channels,
      audienceSize: state.audience?.clientsCount,
    });

    if (result.success) {
      dispatch({ type: "SET_STATUS", payload: "success" });
      success("Campaña creada correctamente");
      setTimeout(() => router.push("/campanas"), 1500);
    } else {
      dispatch({ type: "SET_STATUS", payload: "error", error: result.error });
      error(result.error ?? "Error al crear la campaña");
    }
  };

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <CheckCircle2 size={56} className="text-success" aria-hidden />
        <h2 className="text-xl font-bold text-dark">¡Campaña creada!</h2>
        <p className="text-sm text-grey">Redirigiendo a tus campañas...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Step indicator */}
      <nav aria-label="Pasos del wizard" className="flex items-center gap-0 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.n} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                  state.step > s.n
                    ? "bg-success text-white"
                    : state.step === s.n
                    ? "bg-primary text-white"
                    : "bg-light/50 text-grey"
                )}
                aria-current={state.step === s.n ? "step" : undefined}
              >
                {state.step > s.n ? <CheckCircle2 size={16} /> : s.n}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  state.step === s.n ? "text-primary" : "text-grey"
                )}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-2 mb-4 transition-colors",
                  state.step > s.n ? "bg-success" : "bg-light/50"
                )}
              />
            )}
          </div>
        ))}
      </nav>

      {/* Step content */}
      {state.step === 1 && (
        <Step1Info
          info={state.info}
          onChange={(payload) => dispatch({ type: "SET_INFO", payload })}
          onNext={() => dispatch({ type: "NEXT" })}
        />
      )}
      {state.step === 2 && (
        <Step2Audience
          audiences={audiences}
          selected={state.audience}
          onSelect={(a) => dispatch({ type: "SET_AUDIENCE", payload: a })}
          onNext={() => dispatch({ type: "NEXT" })}
          onPrev={() => dispatch({ type: "PREV" })}
        />
      )}
      {state.step === 3 && (
        <Step3Channels
          channels={channels}
          selected={state.channels}
          onToggle={(id) => dispatch({ type: "TOGGLE_CHANNEL", payload: id })}
          onNext={() => dispatch({ type: "NEXT" })}
          onPrev={() => dispatch({ type: "PREV" })}
        />
      )}
      {state.step === 4 && (
        <Step4Review
          state={state}
          channels={channels}
          onSubmit={handleSubmit}
          onPrev={() => dispatch({ type: "PREV" })}
          submitting={state.status === "submitting"}
          submitError={state.error}
        />
      )}
    </div>
  );
}
