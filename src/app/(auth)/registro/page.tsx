"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";

const schema = z
  .object({
    name: z.string().min(1, "Ingresa tu nombre"),
    razon_social: z.string().min(1, "Ingresa la razón social"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "Mínimo 6 caracteres"),
    repeat_password: z.string(),
    politics: z.literal(true, {
      error: "Debes aceptar los términos y condiciones",
    }),
  })
  .refine((data) => data.password === data.repeat_password, {
    message: "Las contraseñas no coinciden",
    path: ["repeat_password"],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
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

    const result = await registerAction({
      name: data.name,
      email: data.email,
      password: data.password,
      razon_social: data.razon_social,
    });

    if (!result.success) {
      setServerError(result.error ?? "No pudimos crear tu cuenta.");
      return;
    }

    const signInResult = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (signInResult?.error) {
      router.push("/login");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center">
            <span className="text-white font-bold text-xl">B</span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-dark text-center mb-1">Crear cuenta</h1>
        <p className="text-sm text-grey text-center mb-8">Empieza a automatizar tus cobros</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <Input
            label="Nombre"
            autoComplete="name"
            placeholder="Tu nombre"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            label="Razón social"
            autoComplete="organization"
            placeholder="Nombre de tu empresa"
            error={errors.razon_social?.message}
            {...register("razon_social")}
          />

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
              autoComplete="new-password"
              placeholder="••••••••"
              error={errors.password?.message}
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

          <Input
            label="Confirmar contraseña"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            error={errors.repeat_password?.message}
            {...register("repeat_password")}
          />

          <label className="flex items-start gap-2 text-xs text-grey-dark">
            <input type="checkbox" className="mt-0.5" {...register("politics")} />
            <span>
              Acepto los{" "}
              <a href="https://oblicua.co/terminos" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                términos y condiciones
              </a>{" "}
              y la política de tratamiento de datos.
            </span>
          </label>
          {errors.politics && (
            <p className="text-xs text-error font-medium -mt-2">{errors.politics.message}</p>
          )}

          {serverError && (
            <p role="alert" className="text-sm text-error font-medium -mt-1">
              {serverError}
            </p>
          )}

          <Button type="submit" loading={isSubmitting} className="w-full mt-1" size="lg">
            Crear cuenta
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-grey">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="text-primary hover:text-primary-dark font-semibold transition-colors">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
