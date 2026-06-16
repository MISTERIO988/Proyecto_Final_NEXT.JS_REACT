"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, ShieldCheck } from "lucide-react";

export default function EditPerfilForm({ id, initialNombre }: { id: string, initialNombre: string }) {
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
      const res = await fetch(`/api/admin/perfiles/${id}/edit`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: nombre.trim() }),
      });

      if (res.ok) {
        router.push("/admin/perfiles");
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Ocurrió un error al actualizar el perfil.");
      }
    } catch (error) {
      setError("Error de conexión.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {error && (
        <div className="bg-rose-50 border-b border-rose-200 text-rose-600 px-6 py-4 text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Nombre del Perfil
          </label>
          <input 
            type="text" 
            name="nombre"
            defaultValue={initialNombre}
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
            {isSubmitting ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </form>
    </>
  );
}
