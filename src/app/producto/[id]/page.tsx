import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Star, ShieldCheck, Truck, ArrowLeft } from "lucide-react";
import ProductActions from "@/components/ProductActions";
import ProductReviews from "@/components/ProductReviews";
import ExpandableDescription from "@/components/ExpandableDescription";
import ProductGallery from "@/components/ProductGallery";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const producto = await prisma.productos.findUnique({
    where: { id: BigInt(id) },
    include: {
      resenas: {
        include: { users: true },
        orderBy: { created_at: "desc" }
      }
    }
  });

  if (!producto) return notFound();

  const isDeleted = producto.deleted_at !== null;

  const session = await getServerSession(authOptions);
  let isFav = false;
  let hasPurchased = false;
  
  if (session?.user?.id && session?.user?.email) {
    const checkFav = await prisma.favoritos.findFirst({
      where: { 
        user_id: BigInt(session.user.id),
        producto_id: producto.id
      }
    });
    if (checkFav) isFav = true;

    const cliente = await prisma.clientes.findFirst({
      where: { email: session.user.email }
    });
    
    if (cliente) {
      const checkCompra = await prisma.facturas.findFirst({
        where: {
          idcliente: cliente.id,
          pedidos: {
            some: {
              idproducto: producto.id
            }
          }
        }
      });
      if (checkCompra) hasPurchased = true;
    }
  }

  const relacionadosRaw = await prisma.productos.findMany({
    where: {
      categoria: producto.categoria,
      id: { not: producto.id },
      stock: { gt: 0 }
    },
    take: 4,
  });

  const relacionados = relacionadosRaw.map(r => ({
    ...r,
    id: Number(r.id),
    precio_venta: Number(r.precio_venta),
    precio_compra: Number(r.precio_compra)
  }));

  const ratingPromedio = producto.resenas.length > 0
    ? producto.resenas.reduce((acc, curr) => acc + Number(curr.calificacion), 0) / producto.resenas.length
    : 0;

  // Serializar producto para componentes cliente
  const productoSerializado = {
    ...producto,
    id: Number(producto.id),
    precio_venta: Number(producto.precio_venta),
    precio_compra: Number(producto.precio_compra),
    resenas: producto.resenas.map(r => ({
      ...r,
      id: Number(r.id),
      user_id: Number(r.user_id),
      producto_id: Number(r.producto_id),
      users: { ...r.users, id: Number(r.users?.id) }
    })),
    galeria: Array.isArray(producto.galeria) ? producto.galeria as string[] : [],
    isFavorite: isFav
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200 pt-24 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-medium text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Volver al catálogo
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            
            {/* Galería de Imagen */}
            <div className="p-8 lg:p-12 lg:border-r border-slate-100 flex flex-col items-center justify-start bg-white">
              <ProductGallery mainImage={producto.imagen} gallery={productoSerializado.galeria} />
            </div>

            {/* Detalles */}
            <div className="p-8 lg:p-12 flex flex-col">
              <div className="mb-2">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full">
                  {producto.categoria}
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-4 mb-4 leading-tight">
                {producto.nombre}
              </h1>

              <div className="flex items-center gap-4 mb-8">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < Math.round(ratingPromedio) ? "fill-current" : "text-slate-200"}`} />
                  ))}
                </div>
                <span className="text-sm font-medium text-slate-500">
                  {producto.resenas.length} reseñas
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-sm font-medium text-slate-500">SKU: {producto.codigo_barras || 'N/A'}</span>
              </div>

              <div className="mb-8">
                <div className="text-4xl font-black text-slate-900 mb-2">
                  ${Number(producto.precio_venta).toFixed(2)}
                </div>
                <p className="text-sm text-slate-500 font-medium">Precios incluyen IVA. Envío calculado en el carrito.</p>
              </div>

              <ExpandableDescription text={producto.descripcion || "Un excelente producto para tus necesidades tecnológicas."} />

              {/* Acciones de Carrito o Mensaje de No Disponible */}
              {isDeleted ? (
                <div className="mt-8 bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center shadow-sm">
                  <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path></svg>
                  </div>
                  <h3 className="text-xl font-black text-rose-700 mb-2">Este producto no se encuentra disponible</h3>
                  <p className="text-slate-600">Lo sentimos, esta publicación ha sido pausada o eliminada de nuestro catálogo. Gracias por su comprensión.</p>
                </div>
              ) : (
                <>
                  <ProductActions producto={productoSerializado as any} />

                  {/* Beneficios */}
                  <div className="mt-12 pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Garantía Segura</p>
                        <p className="text-xs text-slate-500">30 días de devolución</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center">
                        <Truck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Envío Rápido</p>
                        <p className="text-xs text-slate-500">Recibe en 24/48 hrs</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <ProductReviews productoId={Number(producto.id)} resenasIniciales={productoSerializado.resenas} hasPurchased={hasPurchased} />

        {/* Productos Relacionados */}
        {relacionados.length > 0 && (
          <div className="mt-24">
            <h3 className="text-2xl font-black text-slate-900 mb-8">Productos Relacionados</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relacionados.map(rel => (
                <Link href={`/producto/${rel.id}`} key={rel.id.toString()} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/60 hover:shadow-lg hover:-translate-y-1 transition-all group">
                  <div className="h-40 bg-slate-50 rounded-xl mb-4 p-4 flex items-center justify-center overflow-hidden">
                    {rel.imagen && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/storage/${rel.imagen}`} alt={rel.nombre} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 leading-tight mb-2 line-clamp-2">{rel.nombre}</h4>
                  <p className="font-black text-slate-900">${Number(rel.precio_venta).toFixed(2)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
