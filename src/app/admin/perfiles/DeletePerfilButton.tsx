"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DeletePerfilButton({ id, disabled }: { id: string, disabled: boolean }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  const handleDelete = async () => {
    if (disabled) return;
    setIsDeleting(true);
    setErrorMessage("");

    try {
      const res = await fetch(`/api/admin/perfiles/${id}/delete`, {
        method: "DELETE",
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        router.refresh();
      } else {
        const data = await res.json();
        setErrorMessage(data.error || "Ocurrió un error al eliminar el perfil.");
      }
    } catch (error) {
      setErrorMessage("Error de conexión.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (disabled) {
    return (
      <button 
        disabled
        className="p-2 text-slate-300 cursor-not-allowed rounded-lg"
        title="Perfil del sistema (Bloqueado)"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    );
  }

  return (
    <>
      <button 
        onClick={() => setIsModalOpen(true)}
        className="p-2 rounded-lg transition-colors text-rose-400 hover:text-white hover:bg-rose-500"
        title="Eliminar"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  disabled={isDeleting}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-xl font-black text-slate-900 mb-2">Eliminar Perfil</h3>
              <p className="text-slate-500 mb-6">
                ¿Estás seguro de que deseas eliminar este perfil? Esta acción no se puede deshacer y fallará si hay usuarios usando este perfil.
              </p>

              {errorMessage && (
                <div className="mb-6 p-4 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-sm font-medium">
                  {errorMessage}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setIsModalOpen(false)}
                  disabled={isDeleting}
                  className="flex-1 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-rose-600/20 disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {isDeleting ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
