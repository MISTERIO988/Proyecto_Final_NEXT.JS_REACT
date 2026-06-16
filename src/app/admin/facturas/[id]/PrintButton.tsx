"use client";

import { Printer } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function PrintButton() {
  const searchParams = useSearchParams();
  const autoPrint = searchParams.get('print') === 'true';

  useEffect(() => {
    if (autoPrint) {
      // Small timeout to ensure rendering is complete
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [autoPrint]);

  return (
    <button 
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold transition-all shadow-xl shadow-slate-900/20 hover:-translate-y-0.5 print:hidden"
    >
      <Printer className="w-5 h-5" />
      Imprimir Factura
    </button>
  );
}
