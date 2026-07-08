"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogBody } from "@/components/ui/dialog";
import { channelName } from "@/types";
import { Eye } from "lucide-react";
import type { CobrosRecord } from "@/types";

/** Clickable channel badge that opens the sent-message preview, mirroring V2's invoice.php message modal. */
export function RecordMessageButton({ record }: { record: CobrosRecord }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 group"
        aria-label={`Ver mensaje enviado por ${channelName(record.channel)}`}
      >
        <Badge variant="default">{channelName(record.channel)}</Badge>
        <Eye size={13} className="text-grey-light group-hover:text-primary transition-colors" aria-hidden />
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg">
        <DialogHeader>
          <DialogTitle>Mensaje enviado · {channelName(record.channel)}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          {record.message ? (
            <div
              className="prose prose-sm max-w-none text-sm text-dark [&_*]:max-w-full"
              dangerouslySetInnerHTML={{ __html: record.message }}
            />
          ) : (
            <p className="text-sm text-grey">
              No hay una vista previa del mensaje disponible para este envío.
            </p>
          )}
        </DialogBody>
      </Dialog>
    </>
  );
}
