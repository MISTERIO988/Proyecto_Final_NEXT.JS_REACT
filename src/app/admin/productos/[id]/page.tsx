import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import CategoryInput from "../CategoryInput";

export default async function EditarProductoPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  const productoId = BigInt(id);
  const [producto, categoriasRaw] = await Promise.all([
    prisma.productos.findUnique({ where: { id: productoId } }),
    prisma.productos.findMany({
      where: { deleted_at: null, stock: { gt: 0 } },
      select: { categoria: true },
      distinct: ['categoria']
    })
  ]);

  const categorias = categoriasRaw
    .map(c => c.categoria)
    .filter((c): c is string => Boolean(c && c.trim() !== ""))
    .sort();

  if (!producto) {
    redirect("/admin/productos");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/productos" className="p-2 bg-white rounded-xl shadow-sm border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Editar Producto</h2>
          <p className="text-slate-500 text-sm">Modifica los detalles del producto.</p>
        </div>
      </div>

      <form action={`/api/admin/productos/${productoId}/update`} method="POST" encType="multipart/form-data" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
        
        {/* Información Básica */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Información Básica</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700">Nombre del Producto *</label>
              <input required type="text" name="nombre" defaultValue={producto.nombre} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Código de Barras</label>
              <input type="text" name="codigo_barras" defaultValue={producto.codigo_barras || ''} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Categoría</label>
              <CategoryInput defaultValue={producto.categoria || ''} categorias={categorias} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700">Descripción</label>
              <textarea name="descripcion" rows={4} defaultValue={producto.descripcion || ''} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none resize-none"></textarea>
            </div>
          </div>
        </div>

        {/* Precios e Inventario */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Precios e Inventario</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Precio de Compra *</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-bold">$</span>
                <input required type="number" step="0.01" name="precio_compra" defaultValue={Number(producto.precio_compra)} className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Precio de Venta *</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-bold">$</span>
                <input required type="number" step="0.01" name="precio_venta" defaultValue={Number(producto.precio_venta)} className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Stock Inicial *</label>
              <input required type="number" name="stock" defaultValue={producto.stock} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" />
            </div>
          </div>
        </div>

        {/* Imágenes */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Imágenes y Configuración</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Actualizar Imagen Principal</label>
              <input type="file" name="imagen" accept="image/*" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-black hover:file:bg-slate-200 transition-all outline-none" />
              {producto.imagen && (
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                  <img src={`/storage/${producto.imagen}`} alt="Actual" className="w-10 h-10 rounded object-cover" />
                  <span>Imagen actual configurada</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Actualizar Galería (Secundarias)</label>
              <input type="file" name="galeria" multiple accept="image/*" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-black hover:file:bg-slate-200 transition-all outline-none" />
              <p className="text-xs text-amber-600 font-medium mt-1">Si subes nuevas fotos, estas <b>reemplazarán</b> por completo a la galería actual.</p>
              {producto.galeria && Array.isArray(producto.galeria) && producto.galeria.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-bold text-slate-700 mb-2">Galería Actual ({producto.galeria.length} fotos):</p>
                  <div className="flex flex-wrap gap-2">
                    {producto.galeria.map((img: string, i: number) => (
                      <img key={i} src={`/storage/${img}`} alt={`Galería ${i}`} className="w-12 h-12 rounded object-cover border border-slate-200" />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700 block mb-1">Color de Fondo del Carrusel</label>
              <div className="flex items-center gap-4">
                <input type="color" name="color_fondo" defaultValue={producto.color_fondo || '#f8fafc'} className="w-14 h-14 p-1 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-slate-900 transition-all" />
                <p className="text-xs text-slate-500">Elige manualmente un color (preferiblemente pastel claro) para el fondo de este producto en el carrusel.</p>
              </div>
            </div>
            
            <div className="space-y-2 flex items-center pt-2 md:col-span-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" name="destacado" defaultChecked={producto.destacado} className="peer sr-only" />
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
            Guardar Cambios
          </button>
        </div>

      </form>
    </div>
  );
}
