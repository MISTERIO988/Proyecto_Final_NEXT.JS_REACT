"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";
import { deleteUserAccount } from "./actions";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";

export default function DeleteAccountButton() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteUserAccount();
      toast.success("Tu cuenta ha sido eliminada.");
      // Logout using next-auth
      signOut({ callbackUrl: "/" });
    } catch (error) {
      console.error(error);
      toast.error("Hubo un error al eliminar tu cuenta.");
      setIsDeleting(false);
      setShowModal(false);
    }
  };

  return (
    <>
      <button 
        type="button" 
        onClick={() => setShowModal(true)}
        disabled={isDeleting}
        className="text-rose-600 bg-rose-50 hover:bg-rose-100 px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-rose-100 disabled:opacity-50 mt-8 w-full md:w-auto"
      >
        <Trash2 className="w-5 h-5" />
        Eliminar mi cuenta
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
            onClick={() => !isDeleting && setShowModal(false)}
          ></div>
          
          {/* Modal */}
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => !isDeleting && setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full p-2 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6">
                <AlertTriangle className="w-8 h-8" />
              </div>
              
              <h3 className="text-2xl font-black text-slate-900 mb-2">
                ¿Eliminar tu cuenta?
              </h3>
              
              <p className="text-slate-500 mb-8 leading-relaxed">
                Esta acción no se puede deshacer. Perderás tu historial de pedidos, favoritos y todos los datos asociados a tu perfil.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button
                  onClick={() => !isDeleting && setShowModal(false)}
                  disabled={isDeleting}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md shadow-rose-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Eliminando...
                    </>
                  ) : (
                    "Sí, eliminar cuenta"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
