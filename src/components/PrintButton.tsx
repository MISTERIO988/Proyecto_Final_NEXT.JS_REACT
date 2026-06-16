"use client";
import { Printer } from "lucide-react";

export default function PrintButton({ label = "Exportar Reporte" }: { label?: string }) {
  return (
    <button 
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-indigo-300 hover:text-slate-900 text-slate-700 px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm print:hidden"
    >
      <Printer className="w-5 h-5" />
      {label}
    </button>
  );
}
