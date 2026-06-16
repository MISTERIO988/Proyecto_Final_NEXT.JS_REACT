"use client";

import { useState } from "react";
import { User, Mail, Phone, MapPin, Save } from "lucide-react";
import { updateProfile } from "./actions";
import DeleteAccountButton from "./DeleteAccountButton";
import toast from "react-hot-toast";

export default function ProfileForm({ user }: { user: any }) {
  const [isPending, setIsPending] = useState(false);

  async function handleAction(formData: FormData) {
    setIsPending(true);
    try {
      await updateProfile(formData);
      toast.success("¡Tus datos han sido guardados correctamente!", {
        position: "top-right",
        style: {
          borderRadius: '1rem',
          background: '#10b981',
          color: '#fff',
          fontWeight: 'bold',
        },
      });
    } catch (error) {
      toast.error("Ocurrió un error al guardar tus datos.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form action={handleAction} className="p-8 sm:p-10 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <User className="w-4 h-4 text-slate-400" />
            Nombre Completo
          </label>
          <input 
            required
            type="text" 
            name="name" 
            defaultValue={user.name} 
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none" 
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Mail className="w-4 h-4 text-slate-400" />
            Correo Electrónico
          </label>
          <input 
            disabled
            type="email" 
            defaultValue={user.email} 
            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed outline-none" 
          />
          <p className="text-xs text-slate-400">El correo no puede modificarse.</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Phone className="w-4 h-4 text-slate-400" />
            Teléfono
          </label>
          <input 
            type="tel" 
            name="telefono" 
            defaultValue={user.telefono || ""}
            placeholder="ej. 5512345678"
            pattern="[0-9]{10}"
            maxLength={10}
            title="Ingresa 10 dígitos numéricos"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none" 
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <span className="w-4 h-4 flex items-center justify-center font-bold text-slate-400 text-xs">#</span>
            RFC
          </label>
          <input 
            type="text" 
            name="rfc" 
            defaultValue={user.rfc || ""} 
            placeholder="ej. ABCD123456XYZ"
            maxLength={13}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl uppercase focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none" 
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            Dirección de Envío Completa
          </label>
          <textarea 
            name="direccion" 
            rows={3}
            defaultValue={user.direccion || ""} 
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 transition-all outline-none resize-none" 
          />
        </div>
        
      </div>

      <div className="pt-8 mt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <DeleteAccountButton />
        <button 
          type="submit" 
          disabled={isPending}
          className="w-full md:w-auto bg-slate-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md shadow-slate-900/20 flex items-center justify-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isPending ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
          ) : (
            <Save className="w-5 h-5" />
          )}
          {isPending ? "Guardando..." : "Guardar Cambios"}
        </button>
      </div>
    </form>
  );
}
