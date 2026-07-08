"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { createClientAction } from "@/app/actions/clients";
import { Plus } from "lucide-react";

export function AddClientDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isPending, startTransition] = useTransition();
  const { success, error } = useToast();
  const router = useRouter();

  const close = () => {
    setOpen(false);
    setName("");
    setEmail("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await createClientAction({ name, email: email || undefined });
      if (result.success) {
        success("Deudor agregado");
        close();
        router.refresh();
      } else {
        error(result.error ?? "Error al crear el deudor");
      }
    });
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden />
        Agregar deudor
      </Button>

      <Dialog open={open} onClose={close}>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Agregar deudor</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <Input label="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={close}>
              Cancelar
            </Button>
            <Button type="submit" loading={isPending} disabled={!name.trim()}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </>
  );
}
