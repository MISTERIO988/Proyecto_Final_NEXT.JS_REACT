import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { prisma } from "@/lib/prisma";
import DateInput from "../nuevo/DateInput";
import { notFound } from "next/navigation";

export default async function EditarCuponPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cuponId = BigInt(id);

  const cupon = await prisma.cupones.findUnique({
    where: { id: cuponId }
  });

  if (!cupon) return notFound();

  const categoriasRaw = await prisma.productos.findMany({
    where: { deleted_at: null },
    select: { categoria: true },
    distinct: ['categoria']
  });
  
  const categorias = categoriasRaw
    .map(c => c.categoria)
    .filter((c): c is string => Boolean(c && c.trim() !== ""))
    .sort();

  const defaultDate = cupon.fecha_expiracion 
    ? new Date(cupon.fecha_expiracion.getTime() - cupon.fecha_expiracion.getTimezoneOffset() * 60000).toISOString().split('T')[0] 
    : "";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/cupones" className="p-2 bg-white rounded-xl shadow-sm border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Editar Cupón</h2>
          <p className="text-slate-500 text-sm">Modifica los detalles del código promocional.</p>
        </div>
      </div>

      <form action={`/api/admin/cupones/${id}/edit`} method="POST" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
        
        {/* Información Básica */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Detalles del Cupón</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Código del Cupón *</label>
              <input required type="text" name="codigo" defaultValue={cupon.codigo} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="EJ: VERANO2026" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Descuento (%) *</label>
              <div className="relative">
                <input required type="number" min="1" max="100" name="descuento_porcentaje" defaultValue={cupon.descuento_porcentaje} className="w-full pl-4 pr-8 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="15" />
                <span className="absolute right-4 top-3.5 text-slate-400 font-bold">%</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Fecha de Expiración</label>
              <DateInput defaultValue={defaultDate} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Límite de Usos Totales</label>
              <input type="number" min="1" name="limite_usos" defaultValue={cupon.limite_usos ?? ""} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" placeholder="Dejar en blanco para ilimitado" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Categoría Específica (Opcional)</label>
              <select name="categoria_aplicable" defaultValue={cupon.categoria_aplicable || ""} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none">
                <option value="">Aplicar a toda la tienda</option>
                {categorias.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2 flex items-center pt-8">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" name="solo_primera_compra" defaultChecked={cupon.solo_primera_compra} className="peer sr-only" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                </div>
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Solo Primera Compra</span>
              </label>
            </div>
            
            <div className="space-y-2 flex items-center pt-8">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" name="activo" defaultChecked={cupon.activo} className="peer sr-only" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                </div>
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Cupón Activo</span>
              </label>
            </div>
          </div>
        </div>

        {/* Botón Guardar */}
        <div className="pt-4 flex justify-end">
          <button type="submit" className="bg-slate-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md shadow-slate-900/20 flex items-center gap-2 transform hover:-translate-y-0.5">
            <Save className="w-5 h-5" />
            Guardar Cambios
          </button>
        </div>

      </form>
    </div>
  );
}
