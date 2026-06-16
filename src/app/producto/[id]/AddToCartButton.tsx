"use client";

import { useCartStore } from "@/store/useCartStore";
import { ShoppingCart } from "lucide-react";

export default function AddToCartButton({ producto }: { producto: any }) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAdd = () => {
    addItem({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio_venta,
      imagen: producto.imagen,
      cantidad: 1,
    });
    alert('Producto agregado al carrito');
  };

  return (
    <button
      onClick={handleAdd}
      className="w-full bg-slate-900 hover:bg-slate-900 text-white font-bold py-4 px-8 rounded-2xl flex justify-center items-center gap-3 transition-all shadow-lg hover:shadow-slate-900/25 hover:-translate-y-1"
    >
      <ShoppingCart className="w-6 h-6" />
      <span>Agregar al Carrito</span>
    </button>
  );
}
