"use client";

import { Trash2, AlertTriangle } from "lucide-react";
import { useState, useEffect, useTransition } from "react";
import { createPortal } from "react-dom";
import { eliminarTarjeta } from "./actions";

export default function DeleteCardButton({ cardId }: { cardId: string }) {
  const [isPending, startTransition] = useTransition();
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <button 
        type="button" 
        disabled={isPending}
        onClick={(e) => {
          e.preventDefault();
          setShowModal(true);
        }}
        className="bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white p-4 rounded-2xl transition-all shadow-lg hover:scale-105 disabled:opacity-50 disabled:scale-100" 
        title="Eliminar tarjeta"
      >
        {isPending ? (
          <div className="w-6 h-6 border-2 border-rose-300 border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <Trash2 className="w-6 h-6" />
        )}
      </button>

      {showModal && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">¿Eliminar tarjeta?</h3>
              <p className="text-slate-500 text-sm font-medium">
                Ya no podrás usarla para compras rápidas. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 bg-white border border-slate-200 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  startTransition(async () => {
                    const formData = new FormData();
                    formData.append("id", cardId);
                    await eliminarTarjeta(formData);
                    setShowModal(false);
                  });
                }}
                disabled={isPending}
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl transition-colors shadow-md shadow-rose-500/20 flex justify-center items-center"
              >
                {isPending ? "Eliminando..." : "Sí, Eliminar"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
