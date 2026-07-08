"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { requestOtpAction, verifyOtpAction, resetPasswordAction } from "@/app/actions/auth";

type Step = "email" | "code" | "password" | "done";

export default function RecoverPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await requestOtpAction(email);
    setSubmitting(false);
    if (!result.success) return setError(result.error ?? "Ocurrió un error");
    setStep("code");
  };

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await verifyOtpAction(email, code);
    setSubmitting(false);
    if (!result.success) return setError(result.error ?? "Código incorrecto");
    setStep("password");
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres");
    if (password !== repeatPassword) return setError("Las contraseñas no coinciden");

    setSubmitting(true);
    const result = await resetPasswordAction(email, code, password);
    setSubmitting(false);
    if (!result.success) return setError(result.error ?? "Ocurrió un error");

    setStep("done");
    const signInResult = await signIn("credentials", { email, password, redirect: false });
    if (!signInResult?.error) {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center">
            <span className="text-white font-bold text-xl">B</span>
          </div>
        </div>

        {step === "email" && (
          <>
            <h1 className="text-2xl font-bold text-dark text-center mb-1">Recuperar contraseña</h1>
            <p className="text-sm text-grey text-center mb-8">
              Te enviaremos un código de verificación a tu correo
            </p>
            <form onSubmit={submitEmail} noValidate className="flex flex-col gap-5">
              <Input
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                placeholder="tu@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {error && <p role="alert" className="text-sm text-error font-medium">{error}</p>}
              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Enviar código
              </Button>
            </form>
          </>
        )}

        {step === "code" && (
          <>
            <h1 className="text-2xl font-bold text-dark text-center mb-1">Verifica tu correo</h1>
            <p className="text-sm text-grey text-center mb-8">
              Ingresa el código de 6 dígitos que enviamos a <strong>{email}</strong>
            </p>
            <form onSubmit={submitCode} noValidate className="flex flex-col gap-5">
              <Input
                label="Código de verificación"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
              />
              {error && <p role="alert" className="text-sm text-error font-medium">{error}</p>}
              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Verificar código
              </Button>
              <button
                type="button"
                onClick={() => { setStep("email"); setError(null); }}
                className="text-sm text-primary hover:text-primary-dark font-medium transition-colors self-center"
              >
                Usar otro correo
              </button>
            </form>
          </>
        )}

        {step === "password" && (
          <>
            <h1 className="text-2xl font-bold text-dark text-center mb-1">Nueva contraseña</h1>
            <p className="text-sm text-grey text-center mb-8">Elige una nueva contraseña para tu cuenta</p>
            <form onSubmit={submitPassword} noValidate className="flex flex-col gap-5">
              <Input
                label="Nueva contraseña"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label="Confirmar contraseña"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                required
              />
              {error && <p role="alert" className="text-sm text-error font-medium">{error}</p>}
              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Guardar y continuar
              </Button>
            </form>
          </>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center text-center gap-3 py-4">
            <CheckCircle2 size={40} className="text-success" aria-hidden />
            <h1 className="text-xl font-bold text-dark">Contraseña actualizada</h1>
            <p className="text-sm text-grey">Redirigiendo a tu panel...</p>
          </div>
        )}

        {step !== "done" && (
          <div className="mt-6 text-center">
            <Link href="/login" className="text-sm text-grey hover:text-dark transition-colors">
              Volver a iniciar sesión
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
