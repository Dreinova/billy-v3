"use client";

import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { updateProfileAction } from "@/app/actions/profile";
import { ChangePasswordCard } from "./change-password-card";
import { AddCreditDialog } from "./add-credit-dialog";
import { getInitials, formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import type { StrapiUser, Credit } from "@/types";

interface ProfileFormProps {
  profile: StrapiUser;
  credits: (Credit & { expiringSoon?: boolean | null })[];
}

export function ProfileForm({ profile, credits }: ProfileFormProps) {
  const { update } = useSession();
  const { success, error } = useToast();

  const [username, setUsername] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [nit, setNit] = useState(profile.nit ?? "");
  const [razonSocial, setRazonSocial] = useState(profile.razon_social ?? "");
  const [isSavingProfile, startSavingProfile] = useTransition();

  const balance = Number(profile.balance ?? 0);
  const plan = profile.plan?.name ?? "Sin plan";

  const handleSaveProfile = () => {
    startSavingProfile(async () => {
      const result = await updateProfileAction({ username, email, nit, razon_social: razonSocial });
      if (result.success) {
        await update({ name: username, email });
        success("Perfil actualizado");
      } else {
        error(result.error ?? "Error al actualizar");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark">Mi perfil</h1>
        <p className="text-sm text-grey mt-0.5">Gestiona tu información personal y plan</p>
      </div>

      {/* Avatar + plan */}
      <Card>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full brand-gradient flex items-center justify-center text-white text-lg font-bold shrink-0">
            {getInitials(profile.name ?? profile.email ?? "U")}
          </div>
          <div>
            <p className="font-bold text-dark">{profile.name}</p>
            <p className="text-sm text-grey">{profile.email}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Badge variant="info">{plan}</Badge>
              <span className="text-xs text-grey">
                Saldo: <strong className="text-dark">{formatCurrency(balance)}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Nombre de usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Mi empresa S.A.S"
          />
          <Input
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@empresa.com"
          />
          <Input
            label="Razón social"
            value={razonSocial}
            onChange={(e) => setRazonSocial(e.target.value)}
            placeholder="Nombre legal de tu empresa"
          />
          <Input
            label="NIT"
            value={nit}
            onChange={(e) => setNit(e.target.value)}
            placeholder="900.123.456-7"
          />
        </div>
        <div className="pt-4">
          <Button
            onClick={handleSaveProfile}
            loading={isSavingProfile}
            disabled={!username.trim() || !email.trim()}
          >
            Guardar cambios
          </Button>
        </div>
      </Card>

      <ChangePasswordCard email={profile.email} />

      {/* Plan + credits */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-dark">Plan y créditos</h2>
          <div className="flex items-center gap-3">
            <Link href="/mi-plan" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">
              Ver mi plan →
            </Link>
            <AddCreditDialog />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="bg-pale-bg rounded-xl p-4 text-center">
            <p className="text-xs text-grey mb-1">Plan actual</p>
            <p className="text-sm font-bold text-primary">{plan}</p>
          </div>
          <div className="bg-pale-bg rounded-xl p-4 text-center">
            <p className="text-xs text-grey mb-1">Saldo disponible</p>
            <p className="text-sm font-bold text-dark">{formatCurrency(balance)}</p>
          </div>
        </div>

        {credits.length > 0 && (
          <div className="space-y-2 mb-4">
            <p className="text-xs font-semibold text-grey-dark uppercase tracking-wide">Créditos</p>
            {credits.map((c) => {
              const expiringSoon = c.expiringSoon;
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg border border-light/40 text-sm"
                >
                  <span className="font-semibold text-dark">{c.amount}</span>
                  <span className={expiringSoon ? "text-warning font-medium" : "text-grey"}>
                    Vence {formatDate(c.expiration_date)}
                  </span>
                  <Badge variant={c.status ? "success" : "default"}>
                    {c.status ? "Activo" : "Vencido"}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-xs text-grey">
          Para cambiar de plan o recargar créditos, contáctanos en{" "}
          <a href="mailto:hola@oblicua.co" className="text-primary hover:underline">
            hola@oblicua.co
          </a>
        </p>
      </Card>
    </div>
  );
}
