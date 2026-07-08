"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { requestOtpAction, verifyOtpAction, resetPasswordAction } from "@/app/actions/auth";
import { CheckCircle2 } from "lucide-react";

type Step = "idle" | "code" | "password" | "done";

export function ChangePasswordCard({ email }: { email: string }) {
  const [step, setStep] = useState<Step>("idle");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [isPending, startTransition] = useTransition();
  const { success, error } = useToast();

  const sendCode = () => {
    startTransition(async () => {
      const result = await requestOtpAction(email);
      if (result.success) {
        success(`Enviamos un código a ${email}`);
        setStep("code");
      } else {
        error(result.error ?? "Error al enviar el código");
      }
    });
  };

  const verifyCode = () => {
    startTransition(async () => {
      const result = await verifyOtpAction(email, code);
      if (result.success) {
        setStep("password");
      } else {
        error(result.error ?? "Código incorrecto");
      }
    });
  };

  const submitPassword = () => {
    if (password.length < 6) return error("La contraseña debe tener al menos 6 caracteres");
    if (password !== repeatPassword) return error("Las contraseñas no coinciden");

    startTransition(async () => {
      const result = await resetPasswordAction(email, code, password);
      if (!result.success) return error(result.error ?? "Error al actualizar la contraseña");

      setStep("done");
      success("Contraseña actualizada");
      await signIn("credentials", { email, password, redirect: false });
    });
  };

  const reset = () => {
    setStep("idle");
    setCode("");
    setPassword("");
    setRepeatPassword("");
  };

  return (
    <Card>
      <h2 className="font-bold text-dark mb-4">Cambiar contraseña</h2>

      {step === "idle" && (
        <div className="max-w-sm space-y-3">
          <p className="text-sm text-grey">
            Te enviaremos un código de verificación a <strong className="text-dark">{email}</strong> para confirmar el cambio.
          </p>
          <Button onClick={sendCode} loading={isPending}>
            Enviar código
          </Button>
        </div>
      )}

      {step === "code" && (
        <div className="max-w-sm space-y-3">
          <Input
            label="Código de verificación"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <div className="flex gap-2">
            <Button onClick={verifyCode} loading={isPending} disabled={code.length < 6}>
              Verificar código
            </Button>
            <Button variant="ghost" onClick={reset} disabled={isPending}>
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {step === "password" && (
        <div className="max-w-sm space-y-3">
          <Input
            label="Nueva contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Confirmar nueva contraseña"
            type="password"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
          <Button
            onClick={submitPassword}
            loading={isPending}
            disabled={!password || !repeatPassword}
          >
            Actualizar contraseña
          </Button>
        </div>
      )}

      {step === "done" && (
        <div className="flex items-center gap-2 text-success text-sm font-semibold">
          <CheckCircle2 size={18} aria-hidden />
          Contraseña actualizada correctamente
        </div>
      )}
    </Card>
  );
}
