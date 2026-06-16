import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export default async function FavoritosPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.id) return null;

  const favoritos = await prisma.favoritos.findMany({
    where: { user_id: BigInt(session.user.id) },
    include: {
      productos: true
    },
    orderBy: { created_at: "desc" }
  });

  async function removeFavorito(formData: FormData) {
    "use server";
    const id = BigInt(formData.get("id") as string);
    await prisma.favoritos.delete({ where: { id } });
    revalidatePath("/mi-cuenta/favoritos");
  }

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 sm:p-10 border-b border-slate-100">
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
          Mis Favoritos
        </h1>
        <p className="text-slate-500 mt-2">Productos que has guardado para comprar después.</p>
      </div>

      <div className="p-8 sm:p-10">
        {favoritos.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No tienes favoritos aún</h3>
            <p className="text-slate-500 mb-6">Explora nuestro catálogo y guarda los productos que más te gusten.</p>
            <Link href="/" className="inline-block bg-slate-900 hover:bg-black text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-slate-900/20">
              Explorar Tienda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritos.map((fav) => (
              <div key={fav.id.toString()} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col relative group">
                <form action={removeFavorito} className="absolute top-4 right-4 z-10">
                  <input type="hidden" name="id" value={fav.id.toString()} />
                  <button type="submit" className="bg-white text-rose-500 p-2 rounded-full shadow-sm hover:scale-110 hover:bg-rose-50 transition-all" title="Eliminar de favoritos">
                    <Heart className="w-4 h-4 fill-rose-500" />
                  </button>
                </form>

                <Link href={`/producto/${fav.producto_id}`} className="block h-40 bg-white rounded-xl mb-4 p-4 overflow-hidden group-hover:shadow-sm transition-shadow">
                  {fav.productos.imagen ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/storage/${fav.productos.imagen}`} alt={fav.productos.nombre} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform" />
                  ) : null}
                </Link>

                <div className="flex-1 flex flex-col">
                  <Link href={`/producto/${fav.producto_id}`}>
                    <h3 className="font-bold text-slate-900 leading-tight mb-2 line-clamp-2 hover:text-slate-900 transition-colors">
                      {fav.productos.nombre}
                    </h3>
                  </Link>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <span className="text-xl font-black text-slate-900">
                      {formatter.format(Number(fav.productos.precio_venta))}
                    </span>
                    <Link href={`/producto/${fav.producto_id}`} className="bg-slate-900 hover:bg-black hover:-translate-y-0.5 shadow-md hover:shadow-lg text-white p-2.5 rounded-lg transition-all">
                      <ShoppingCart className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
