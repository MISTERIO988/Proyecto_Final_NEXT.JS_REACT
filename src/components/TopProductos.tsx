import Image from "next/image";
import { TrendingUp, Package } from "lucide-react";

type TopProducto = {
  id: string;
  nombre: string;
  imagen: string | null;
  cantidad: number;
  total: number;
};

export default function TopProductos({ productos }: { productos: TopProducto[] }) {
  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-6">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-indigo-600" />
        <h3 className="font-bold text-slate-800">Top 5 Productos Más Vendidos</h3>
      </div>
      
      <div className="divide-y divide-slate-100">
        {productos.length === 0 ? (
          <div className="px-6 py-8 text-center text-slate-500">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm">No hay ventas registradas en este periodo.</p>
          </div>
        ) : (
          productos.map((producto, index) => (
            <div key={producto.id} className="p-4 sm:px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-8 text-center font-black text-slate-300 text-lg">
                  #{index + 1}
                </div>
                <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200">
                  {producto.imagen ? (
                    <Image src={`/storage/${producto.imagen}`} alt={producto.nombre} width={48} height={48} className="object-cover w-full h-full" />
                  ) : (
                    <Package className="w-6 h-6 text-slate-300" />
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{producto.nombre}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{producto.cantidad} unidades vendidas</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-600">{formatter.format(producto.total)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
