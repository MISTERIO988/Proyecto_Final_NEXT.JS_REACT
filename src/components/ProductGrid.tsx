"use client";

import Link from "next/link";
import { Image as ImageIcon, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import toast from "react-hot-toast";
import FavoriteButton from "@/components/FavoriteButton";

export default function ProductGrid({ productos }: { productos: any[] }) {
  const addItem = useCartStore((state) => state.addItem);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12" id="catalogo">
      <section>
        <div className="flex items-end justify-between mb-10 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Todos los Productos
            </h2>
          </div>
          <span className="hidden sm:inline-flex bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">
            {productos.length} Productos
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {productos.map((producto) => (
            <div key={producto.id.toString()} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100/60 hover:shadow-xl hover:-translate-y-2 hover:border-slate-200 transition-all duration-500 flex flex-col h-full group relative">
              <div className="flex justify-between items-start mb-4 relative z-10">
                {producto.stock < 10 ? (
                  <span className="bg-rose-100 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-full flex items-center shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-rose-500 mr-1.5 animate-pulse"></span>
                    Solo {producto.stock}
                  </span>
                ) : (
                  <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full flex items-center shadow-sm">
                    Stock
                  </span>
                )}
                
                <FavoriteButton 
                  productoId={Number(producto.id)} 
                  initialState={producto.isFavorite} 
                  className="bg-white rounded-full p-2 shadow-sm hover:shadow-md flex items-center justify-center z-20"
                />
              </div>

              <Link href={`/producto/${producto.id}`} className="block relative h-48 mb-6 bg-slate-50 rounded-2xl overflow-hidden group-hover:bg-slate-100/50 transition-colors">
                {producto.imagen ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/storage/${producto.imagen}`}
                    alt={producto.nombre}
                    className="w-full h-full object-contain p-4 mix-blend-multiply filter group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <ImageIcon className="w-12 h-12" />
                  </div>
                )}
              </Link>

              <div className="flex-grow flex flex-col">
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">{producto.categoria}</p>
                <Link href={`/producto/${producto.id}`}>
                  <h3 className="font-bold text-lg text-slate-900 leading-tight mb-2 group-hover:text-slate-900 transition-colors line-clamp-2">
                    {producto.nombre}
                  </h3>
                </Link>
                
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                  <span className="text-2xl font-black text-slate-900">${Number(producto.precio_venta).toFixed(2)}</span>
                  {(() => {
                    const cartItem = items.find(i => i.id === producto.id);
                    if (cartItem) {
                      return (
                        <div onClick={(e) => e.preventDefault()} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-1 py-1 h-12 shadow-sm">
                          <button onClick={(e) => {
                            e.preventDefault();
                            if ((cartItem.cantidad || 1) > 1) {
                              updateQuantity(producto.id, (cartItem.cantidad || 1) - 1);
                            } else {
                              removeItem(producto.id);
                            }
                          }} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-white rounded-lg transition-colors font-black text-lg">-</button>
                          <span className="w-6 text-center font-bold text-slate-800">{cartItem.cantidad || 1}</span>
                          <button onClick={(e) => {
                            e.preventDefault();
                            updateQuantity(producto.id, Math.min(producto.stock, (cartItem.cantidad || 1) + 1));
                          }} disabled={(cartItem.cantidad || 1) >= producto.stock} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-white rounded-lg transition-colors font-black text-lg disabled:opacity-30 disabled:cursor-not-allowed">+</button>
                        </div>
                      );
                    }
                    return (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          addItem({
                            id: producto.id,
                            nombre: producto.nombre,
                            precio: Number(producto.precio_venta),
                            imagen: producto.imagen,
                            cantidad: 1,
                            stock: producto.stock
                          });
                          toast.success('Producto agregado al carrito');
                        }}
                        className="bg-slate-900 hover:bg-slate-900 text-white p-3 rounded-xl transition-colors shadow-sm hover:shadow-lg hover:-translate-y-1 h-12 w-12 flex items-center justify-center"
                      >
                        <ShoppingCart className="w-5 h-5" />
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
