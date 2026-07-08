"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TutorialButton } from "@/components/ui/tutorial-button";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";

const schema = z.object({
  email:    z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setServerError(null);

    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setServerError("Usuario o contraseña incorrectos.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        {/* Logo mark */}
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center">
            <span className="text-white font-bold text-xl">B</span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-dark text-center mb-1">
          Iniciar sesión
        </h1>
        <p className="text-sm text-grey text-center mb-8">
          Bienvenido a Billy
        </p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <Input
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            placeholder="tu@empresa.com"
            error={errors.email?.message}
            {...register("email")}
          />

          <div className="relative">
            <Input
              label="Contraseña"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              aria-describedby={serverError ? "server-error" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 bottom-[9px] text-grey hover:text-dark transition-colors"
              aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Server error */}
          {serverError && (
            <p id="server-error" role="alert" className="text-sm text-error font-medium -mt-2">
              {serverError}
            </p>
          )}

          <Button type="submit" loading={isSubmitting} className="w-full mt-1" size="lg">
            Iniciar sesión
          </Button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-center">
          <Link
            href="/recuperar-contrasena"
            className="text-sm text-primary hover:text-primary-dark font-medium transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>

          <p className="text-sm text-grey flex items-center justify-center gap-1.5">
            ¿No tienes cuenta?{" "}
            <Link
              href="/registro"
              className="text-primary hover:text-primary-dark font-semibold transition-colors"
            >
              Regístrate gratis
            </Link>
            <TutorialButton src="/tutorials/registro.mp4" label="Tutorial de registro" />
          </p>
        </div>
      </div>
    </div>
  );
}
