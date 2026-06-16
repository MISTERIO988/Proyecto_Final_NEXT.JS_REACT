"use client";

import { useState } from "react";
import { RefreshCw, CheckCircle2 } from "lucide-react";

export default function RestoreButton({ id }: { id: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        type="button"
        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all hover:scale-110"
        title="Restaurar Factura"
        onClick={() => setIsOpen(true)}
      >
        <RefreshCw className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-5 mx-auto">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h3 className="text-xl font-black text-slate-900 text-center mb-2 tracking-tight">¿Restaurar Factura?</h3>
              <p className="text-slate-500 text-center mb-8 text-sm leading-relaxed">
                Esta factura volverá a aparecer en el panel principal de administrador junto con las demás.
              </p>
              
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-4 py-3 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 font-bold transition-all"
                >
                  Cancelar
                </button>
                <form action={`/api/admin/facturas/${id}/restore`} method="POST" className="flex-1">
                  <button 
                    type="submit"
                    className="w-full px-4 py-3 rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 font-bold transition-all shadow-lg shadow-emerald-200"
                  >
                    Sí, Restaurar
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
