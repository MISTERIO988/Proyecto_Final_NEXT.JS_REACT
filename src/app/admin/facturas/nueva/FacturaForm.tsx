"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/RichTextEditor";
import { Trash2, Plus } from "lucide-react";

export default function FacturaForm({ clientes, productos, formaspago, estadosfacturas }: any) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [idcliente, setIdcliente] = useState("");
  const [idforma, setIdforma] = useState("");
  const [idestado, setIdestado] = useState("");
  const [detalles, setDetalles] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<{idproducto: string, cantidad: number}[]>([]);

  const addProduct = () => {
    setSelectedProducts([...selectedProducts, { idproducto: "", cantidad: 1 }]);
  };

  const removeProduct = (index: number) => {
    const newProducts = [...selectedProducts];
    newProducts.splice(index, 1);
    setSelectedProducts(newProducts);
  };

  const updateProduct = (index: number, field: string, value: string | number) => {
    const newProducts = [...selectedProducts] as any;
    newProducts[index][field] = value;
    setSelectedProducts(newProducts);
  };

  const calcularTotal = () => {
    return selectedProducts.reduce((acc, curr) => {
      if (!curr.idproducto) return acc;
      const p = productos.find((prod: any) => prod.id.toString() === curr.idproducto);
      if (!p) return acc;
      return acc + (Number(p.precio_venta) * curr.cantidad);
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idcliente || !idforma || !idestado || selectedProducts.length === 0) {
      alert("Por favor completa todos los campos requeridos y agrega al menos un producto.");
      return;
    }
    if (selectedProducts.some(p => !p.idproducto || p.cantidad < 1)) {
      alert("Todos los productos deben tener un artículo seleccionado y cantidad válida.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/facturas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idcliente,
          idforma,
          idestado,
          detalles,
          productos: selectedProducts
        }),
      });

      if (res.ok) {
        router.push("/admin/facturas");
        router.refresh();
      } else {
        const errorText = await res.text();
        let errorMsg = errorText;
        try {
          const errorData = JSON.parse(errorText);
          errorMsg = errorData.error || errorText;
        } catch(e){}
        alert("Error de la API: " + errorMsg);
      }
    } catch (error: any) {
      alert("Ocurrió un error de red o de código: " + error.message);
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Contenedor Principal */}
      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Cliente *</label>
            <select 
              value={idcliente} 
              onChange={(e) => setIdcliente(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((c: any) => (
                <option key={c.id.toString()} value={c.id.toString()}>{c.nombre} ({c.email})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Forma de Pago *</label>
            <select 
              value={idforma} 
              onChange={(e) => setIdforma(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            >
              <option value="">Selecciona método</option>
              {formaspago.map((f: any) => (
                <option key={f.id.toString()} value={f.id.toString()}>{f.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Estado de Factura *</label>
            <select 
              value={idestado} 
              onChange={(e) => setIdestado(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            >
              <option value="">Selecciona estado</option>
              {estadosfacturas.map((e: any) => (
                <option key={e.id.toString()} value={e.id.toString()}>{e.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Productos */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <label className="block text-sm font-bold text-slate-700">Productos *</label>
            <button 
              type="button" 
              onClick={addProduct}
              className="inline-flex items-center gap-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-bold transition-colors"
            >
              <Plus className="w-4 h-4" /> Agregar Producto
            </button>
          </div>

          <div className="space-y-4">
            {selectedProducts.map((sp, index) => (
              <div key={index} className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex-1">
                  <select 
                    value={sp.idproducto} 
                    onChange={(e) => updateProduct(index, "idproducto", e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                    required
                  >
                    <option value="">Selecciona un producto</option>
                    {productos.map((p: any) => (
                      <option key={p.id.toString()} value={p.id.toString()}>{p.nombre} - ${p.precio_venta}</option>
                    ))}
                  </select>
                </div>
                <div className="w-24">
                  <input 
                    type="number" 
                    min="1" 
                    value={sp.cantidad} 
                    onChange={(e) => updateProduct(index, "cantidad", Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                    required
                  />
                </div>
                <button 
                  type="button" 
                  onClick={() => removeProduct(index)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {selectedProducts.length === 0 && (
              <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
                Aún no has agregado productos. Da clic en "Agregar Producto".
              </div>
            )}
          </div>
          <div className="mt-6 text-right">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest mr-4">Total Calculado:</span>
            <span className="text-2xl font-black text-slate-900">
              {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(calcularTotal())}
            </span>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Notas Adicionales con React Quill */}
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Notas Adicionales (Visible en la factura impresa)</label>
          <RichTextEditor value={detalles} onChange={setDetalles} />
        </div>

      </div>

      <div className="flex justify-end">
        <button 
          type="submit" 
          disabled={isLoading}
          className="bg-slate-900 hover:bg-black disabled:opacity-50 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-xl shadow-slate-900/20 hover:-translate-y-0.5 text-lg"
        >
          {isLoading ? "Creando Factura..." : "Crear Factura"}
        </button>
      </div>
    </form>
  );
}
