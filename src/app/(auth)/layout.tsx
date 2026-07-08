import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid grid-rows-[64px_1fr] bg-pale-bg">
      {/* Header */}
      <header className="brand-gradient flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-xl tracking-tight">Billy</span>
          <span className="text-white/60 text-xs font-medium">by Oblicua</span>
        </div>
        <a
          href="/centro-ayuda"
          target="_blank"
          className="text-white/80 hover:text-white text-sm font-medium transition-colors"
        >
          Centro de ayuda
        </a>
      </header>

      {/* Content */}
      <main className="flex items-center justify-center p-6">
        {children}
      </main>
    </div>
  );
}
