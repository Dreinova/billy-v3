"use client";

import { cn } from "@/lib/utils";
import { ImageUp, Loader2 } from "lucide-react";
import { useRef, useState } from "react";

interface FileDropzoneProps {
  label: string;
  hint?: string;
  previewUrl?: string | null;
  uploading?: boolean;
  onFileSelected: (file: File) => void;
  accept?: string;
}

export function FileDropzone({
  label,
  hint,
  previewUrl,
  uploading,
  onFileSelected,
  accept = "image/*",
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-semibold text-grey-dark">{label}</span>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        className={cn(
          "relative flex items-center gap-4 rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors",
          dragOver ? "border-primary bg-primary-light/20" : "border-light hover:border-grey-light"
        )}
      >
        <div className="w-16 h-16 shrink-0 rounded-lg bg-pale-bg overflow-hidden flex items-center justify-center">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImageUp size={22} className="text-grey-light" aria-hidden />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-dark">
            {previewUrl ? "Cambiar imagen" : "Arrastra una imagen o haz clic para subir"}
          </p>
          {hint && <p className="text-xs text-grey mt-0.5">{hint}</p>}
        </div>
        {uploading && <Loader2 size={18} className="animate-spin text-primary shrink-0" aria-hidden />}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  );
}
