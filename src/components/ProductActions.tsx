"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import FavoriteButton from "@/components/FavoriteButton";

export default function ProductActions({ producto }: { producto: any }) {
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const [cantidad, setCantidad] = useState(1);
  const [added, setAdded] = useState(false);

  const inCart = items.find(i => i.id === producto.id.toString())?.cantidad || 0;
  const maxAvailable = producto.stock - inCart;

  const handleAddToCart = () => {
    if (cantidad > maxAvailable || maxAvailable === 0) return;
    addItem({
      id: producto.id.toString(),
      nombre: producto.nombre,
      precio: Number(producto.precio_venta),
      imagen: producto.imagen,
      cantidad: cantidad,
      stock: producto.stock
    });
    setAdded(true);
    setCantidad(1);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
          <button 
            onClick={() => setCantidad(Math.max(1, cantidad - 1))}
            className="px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors font-bold"
          >
            -
          </button>
          <span className="w-12 text-center font-bold text-slate-800">{cantidad}</span>
          <button 
            onClick={() => setCantidad(Math.min(maxAvailable, cantidad + 1))}
            disabled={cantidad >= maxAvailable || maxAvailable === 0}
            className="px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors font-bold disabled:opacity-30 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
        <p className="text-sm text-slate-500">
          {producto.stock} unidades disponibles
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleAddToCart}
          disabled={producto.stock === 0 || maxAvailable === 0}
          className={`flex-1 flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all shadow-md transform hover:-translate-y-0.5 ${
            added 
              ? "bg-emerald-500 text-white shadow-emerald-500/30" 
              : "bg-slate-900 hover:bg-black text-white shadow-slate-900/20 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:transform-none"
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          {added ? "¡Agregado!" : "Agregar al Carrito"}
        </button>
        
        <FavoriteButton 
          productoId={Number(producto.id)} 
          initialState={producto.isFavorite}
          className="flex items-center justify-center gap-2 px-8 py-4 bg-white border-2 border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-600 hover:text-rose-500 rounded-xl font-bold transition-all group"
        >
          <span className="sm:hidden">Favoritos</span>
        </FavoriteButton>
      </div>
    </div>
  );
}
