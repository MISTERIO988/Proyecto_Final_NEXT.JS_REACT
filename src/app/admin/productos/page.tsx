import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, Edit, Trash2, Tag, Image as ImageIcon, Package, AlertTriangle } from "lucide-react";
import DeleteProductButton from "./DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductosPage() {
  const productos = await prisma.productos.findMany({
    where: {
      deleted_at: null
    },
    orderBy: {
      created_at: "desc"
    }
  });

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  const productosAgrupados = productos.reduce((acc, prod) => {
    const cat = prod.categoria || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(prod);
    return acc;
  }, {} as Record<string, typeof productos>);

  const productosAgotandose = productos.filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Inventario</h2>
          <p className="text-slate-500 text-sm mt-1">Gestiona el catálogo de tu tienda</p>
        </div>
        <Link 
          href="/admin/productos/nuevo"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold transition-all shadow-xl shadow-slate-900/20 hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          Añadir Producto
        </Link>
      </div>

      <div className="space-y-10">
        
        {productosAgotandose.length > 0 && (
          <div className="mb-12">
            <h4 className="text-xs font-bold text-rose-500 mb-6 tracking-[0.2em] uppercase flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Por Agotarse
              <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full shadow-sm">{productosAgotandose.length}</span>
            </h4>
            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden relative border border-slate-100">
              <div className="absolute top-0 left-0 w-1 h-full bg-rose-500"></div>
              <div className="overflow-x-auto p-2">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-400 font-bold text-xs tracking-widest uppercase border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 font-bold">Producto</th>
                      <th className="px-6 py-4 font-bold">Código</th>
                      <th className="px-6 py-4 font-bold">Precio</th>
                      <th className="px-6 py-4 font-bold">Stock</th>
                      <th className="px-6 py-4 text-right font-bold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {productosAgotandose.map((prod) => (
                      <tr key={`alerta-${prod.id.toString()}`} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                              {prod.imagen ? (
                                <img src={`/storage/${prod.imagen}`} alt={prod.nombre} className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-2">
                                {prod.nombre}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-medium">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-slate-400" />
                            {prod.codigo_barras || 'Sin código'}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">{formatter.format(Number(prod.precio_venta))}</td>
                        <td className="px-6 py-4">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-rose-200 bg-rose-50 shadow-sm text-rose-700">
                            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                            {prod.stock} ud.
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 transition-opacity">
                            <Link 
                              href={`/admin/productos/${prod.id}`}
                              className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <DeleteProductButton id={prod.id.toString()} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {Object.entries(productosAgrupados).map(([categoria, prods]) => (
          <div key={categoria} className="mb-12">
            <h4 className="text-sm font-black text-slate-700 mb-6 tracking-widest uppercase flex items-center gap-3">
              {categoria}
              <span className="bg-slate-200 text-slate-700 text-xs px-2.5 py-0.5 rounded-full font-bold">{prods.length}</span>
            </h4>
            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-slate-100">
              <div className="overflow-x-auto p-2">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-400 font-bold text-xs tracking-widest uppercase border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 font-bold">Producto</th>
                      <th className="px-6 py-4 font-bold">Código</th>
                      <th className="px-6 py-4 font-bold">Precio</th>
                      <th className="px-6 py-4 font-bold">Stock</th>
                      <th className="px-6 py-4 text-right font-bold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {prods.map((prod) => (
                      <tr key={prod.id.toString()} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                              {prod.imagen ? (
                                <img src={`/storage/${prod.imagen}`} alt={prod.nombre} className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-2">
                                {prod.nombre}
                                {prod.destacado && (
                                  <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20" title="Producto Estrella"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-medium">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-slate-400" />
                            {prod.codigo_barras || 'Sin código'}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">{formatter.format(Number(prod.precio_venta))}</td>
                        <td className="px-6 py-4">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white shadow-sm">
                            <div className={`w-2 h-2 rounded-full ${prod.stock <= 5 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                            <span className="text-slate-700">{prod.stock} ud.</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 transition-opacity">
                            <Link 
                              href={`/admin/productos/${prod.id}`}
                              className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <DeleteProductButton id={prod.id.toString()} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
        {productos.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center text-slate-500">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-lg font-medium text-slate-700">No hay productos en inventario</p>
            <p className="text-sm mt-1">Añade tu primer producto para empezar a vender.</p>
          </div>
        )}
      </div>
    </div>
  );
}
