"use client";

import { useState } from "react";
import { Dialog, DialogHeader, DialogTitle, DialogBody } from "@/components/ui/dialog";

interface TutorialButtonProps {
  src: string;
  label: string;
}

/** Small "?" trigger that opens the matching V2 tutorial video in a modal. */
export function TutorialButton({ src, label }: TutorialButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Ver video tutorial: ${label}`}
        title="Ver video tutorial"
        className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-grey-light text-grey hover:border-primary hover:text-primary transition-colors text-xs font-bold shrink-0"
      >
        ?
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg">
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          {open && (
            <video src={src} controls autoPlay className="w-full rounded-lg" />
          )}
        </DialogBody>
      </Dialog>
    </>
  );
}
