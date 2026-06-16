"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";

export default function NuevoPerfilPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const nombre = formData.get("nombre") as string;

    if (!nombre || nombre.trim().length === 0) {
      setError("El nombre del perfil es requerido.");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/perfiles/nuevo", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        router.push("/admin/perfiles");
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Ocurrió un error al crear el perfil.");
      }
    } catch (error) {
      setError("Error de conexión.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link 
          href="/admin/perfiles"
          className="p-2 hover:bg-slate-200 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-500" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Nuevo Perfil</h2>
          <p className="text-slate-500 text-sm mt-1">Crea un nuevo rol en el sistema</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Nombre del Perfil
            </label>
            <input 
              type="text" 
              name="nombre"
              required
              className="w-full bg-slate-50 border-0 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              placeholder="Ej. Editor, Soporte, Gerente..."
            />
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
            <Link
              href="/admin/perfiles"
              className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20"
            >
              <Save className="w-5 h-5" />
              {isSubmitting ? "Guardando..." : "Guardar Perfil"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
