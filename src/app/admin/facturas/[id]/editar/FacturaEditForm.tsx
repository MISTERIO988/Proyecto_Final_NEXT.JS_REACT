"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/RichTextEditor";

export default function FacturaEditForm({ factura, formaspago, estadosfacturas }: any) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [idforma, setIdforma] = useState(factura.idforma.toString());
  const [idestado, setIdestado] = useState(factura.idestado.toString());
  const [detalles, setDetalles] = useState(factura.detalles || "");
  const [archivo, setArchivo] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("idforma", idforma);
      formData.append("idestado", idestado);
      formData.append("detalles", detalles);
      if (archivo) {
        formData.append("archivo", archivo);
      }

      const res = await fetch(`/api/admin/facturas/${factura.id.toString()}`, {
        method: "PUT",
        body: formData,
      });

      if (res.ok) {
        router.push("/admin/facturas");
        router.refresh();
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Ocurrió un error");
      }
    } catch (error) {
      alert("Ocurrió un error");
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 space-y-6">
        
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm text-slate-700 mb-6">
          <p><span className="font-bold">Cliente:</span> {factura.clientes.nombre}</p>
          <p><span className="font-bold">Total:</span> ${Number(factura.valor).toFixed(2)}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Forma de Pago</label>
            <select 
              value={idforma} 
              onChange={(e) => setIdforma(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            >
              {formaspago.map((f: any) => (
                <option key={f.id.toString()} value={f.id.toString()}>{f.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Estado de Factura</label>
            <select 
              value={idestado} 
              onChange={(e) => setIdestado(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            >
              {estadosfacturas.map((e: any) => (
                <option key={e.id.toString()} value={e.id.toString()}>{e.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <hr className="border-slate-100" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Notas Adicionales con React Quill */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Notas Adicionales (Visible en la factura impresa)</label>
            <RichTextEditor value={detalles} onChange={setDetalles} />
          </div>

          {/* Subir Archivo/Comprobante */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Archivo / Comprobante</label>
            <div className="bg-slate-50 border border-slate-200 border-dashed rounded-xl p-4 text-center">
              {factura.archivo && !archivo && (
                <div className="mb-4">
                  <p className="text-xs text-slate-500 mb-2">Archivo actual:</p>
                  <img src={`/storage/${factura.archivo}`} alt="Comprobante" className="max-h-32 mx-auto rounded-lg shadow-sm" />
                </div>
              )}
              <input 
                type="file" 
                accept="image/*,.pdf"
                onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-black"
              />
              <p className="text-xs text-slate-400 mt-2">Sube una nueva imagen para reemplazar la actual.</p>
            </div>
          </div>
        </div>

      </div>

      <div className="flex justify-end gap-4">
        <button 
          type="button"
          onClick={() => router.back()}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-8 py-4 rounded-xl font-bold transition-all text-lg"
        >
          Cancelar
        </button>
        <button 
          type="submit" 
          disabled={isLoading}
          className="bg-slate-900 hover:bg-black disabled:opacity-50 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-xl shadow-slate-900/20 hover:-translate-y-0.5 text-lg"
        >
          {isLoading ? "Guardando..." : "Guardar Cambios"}
        </button>
      </div>
    </form>
  );
}
