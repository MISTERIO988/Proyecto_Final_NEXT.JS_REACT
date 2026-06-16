"use client";

import { useState } from "react";
import { Save, AlertCircle } from "lucide-react";
import CategoryInput from "../CategoryInput";

export default function CreateProductForm({ categorias }: { categorias: string[] }) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const codigo = formData.get("codigo_barras") as string;
    
    if (codigo) {
      // Check if barcode exists
      const res = await fetch(`/api/admin/productos/check-barcode?codigo=${encodeURIComponent(codigo)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.exists) {
          setErrorMsg("Error: El código de barras ingresado ya está siendo usado por otro producto en el inventario. Por favor, verifica e intenta con uno diferente.");
          // Scroll to top to show error
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return; // Stop submission!
        }
      }
    }
    
    // If no error or check passes, submit the form natively
    form.submit();
  };

  return (
    <>
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="font-medium text-sm">{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} action="/api/admin/productos/create" method="POST" encType="multipart/form-data" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
        {/* Información Básica */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Información Básica</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700">Nombre del Producto *</label>
              <input required type="text" name="nombre" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="Ej. MacBook Pro 16''" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Código de Barras</label>
              <input type="text" name="codigo_barras" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="Opcional" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Categoría</label>
              <CategoryInput categorias={categorias} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700">Descripción</label>
              <textarea name="descripcion" rows={4} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none resize-none" placeholder="Describe los detalles y características..."></textarea>
            </div>
          </div>
        </div>

        {/* Precios e Inventario */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Precios e Inventario</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Precio de Compra (Costo) *</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-bold">$</span>
                <input required type="number" step="0.01" name="precio_compra" className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="0.00" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Precio de Venta *</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-bold">$</span>
                <input required type="number" step="0.01" name="precio_venta" className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="0.00" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Stock Inicial *</label>
              <input required type="number" name="stock" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="0" />
            </div>
          </div>
        </div>

        {/* Imágenes */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Imágenes y Configuración</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Imagen Principal</label>
              <input type="file" name="imagen" accept="image/*" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-black hover:file:bg-slate-200 transition-all outline-none" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Galería (Múltiples Fotos Secundarias)</label>
              <input type="file" name="galeria" multiple accept="image/*" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-black hover:file:bg-slate-200 transition-all outline-none" />
              <p className="text-xs text-slate-500">Selecciona varias fotos a la vez para armar el carrusel.</p>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700 block mb-1">Color de Fondo del Carrusel</label>
              <div className="flex items-center gap-4">
                <input type="color" name="color_fondo" defaultValue="#f8fafc" className="w-14 h-14 p-1 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-slate-900 transition-all" />
                <p className="text-xs text-slate-500">Elige manualmente un color (preferiblemente pastel claro) para el fondo de este producto en el carrusel.</p>
              </div>
            </div>
            
            <div className="space-y-2 flex items-center pt-2 md:col-span-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" name="destacado" className="peer sr-only" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                </div>
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Marcar como Producto Destacado</span>
              </label>
            </div>
          </div>
        </div>

        {/* Botón Guardar */}
        <div className="pt-4 flex justify-end">
          <button type="submit" className="bg-slate-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md shadow-slate-900/20 flex items-center gap-2 transform hover:-translate-y-0.5">
            <Save className="w-5 h-5" />
            Guardar Producto
          </button>
        </div>

      </form>
    </>
  );
}
