import { prisma } from "@/lib/prisma";
import { DollarSign, ShoppingCart, AlertCircle, TrendingUp } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  // 1. Pedidos Nuevos (Total de Facturas)
  const pedidosNuevos = await prisma.facturas.count();

  // 2. Alertas de Stock (Productos con stock <= 5 y no eliminados)
  const alertasStock = await prisma.productos.count({
    where: { 
      stock: { lte: 5 },
      deleted_at: null
    },
  });

  // 3. Ventas Totales y Ganancias
  // Obtener todas las facturas con sus pedidos y productos relacionados
  const facturas = await prisma.facturas.findMany({
    include: {
      pedidos: {
        include: {
          productos: true
        }
      }
    }
  });

  let totalVentas = 0;
  let totalGanancias = 0;

  for (const factura of facturas) {
    // Sumar al total de ventas
    totalVentas += Number(factura.valor);

    // Calcular ganancia neta de los pedidos de esta factura
    let gananciaFactura = 0;
    for (const pedido of factura.pedidos) {
      const costo = pedido.productos?.precio_compra ? Number(pedido.productos.precio_compra) : 0;
      const precioVenta = Number(pedido.precio_unitario);
      gananciaFactura += (precioVenta - costo) * pedido.cantidad;
    }

    // Restar descuento aplicado en la factura
    gananciaFactura -= Number(factura.descuento_aplicado);
    totalGanancias += gananciaFactura;
  }

  // 4. Pedidos Recientes
  const pedidosRecientes = await prisma.facturas.findMany({
    take: 5,
    orderBy: { created_at: 'desc' },
    include: {
      clientes: true,
      estadosfacturas: true,
    }
  });

  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Panel de Control</h2>
          <p className="text-slate-500 text-sm mt-1">Resumen del rendimiento de tu tienda</p>
        </div>
      </div>

      {/* Tarjetas de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-slate-900 rounded-[2rem] p-8 shadow-xl shadow-slate-900/20 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
          <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-500">
            <DollarSign className="w-32 h-32 text-white" />
          </div>
          <div className="relative z-10">
            <h3 className="text-slate-400 font-bold text-xs tracking-[0.2em] uppercase mb-4">Ventas Totales</h3>
            <p className="text-4xl md:text-5xl font-black text-white tracking-tighter">{formatter.format(totalVentas)}</p>
            <div className="flex items-center gap-2 mt-6 text-sm">
              <span className="bg-white/10 text-emerald-400 px-3 py-1 rounded-full font-bold flex items-center backdrop-blur-md">
                <TrendingUp className="w-4 h-4 mr-1" /> +12%
              </span>
              <span className="text-slate-500">vs mes anterior</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-slate-400 font-bold text-xs tracking-[0.2em] uppercase mb-2">Ganancia Neta</h3>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{formatter.format(totalGanancias)}</p>
          <div className="mt-4">
            <span className="text-slate-400 text-sm">Margen de rentabilidad</span>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900">
              <ShoppingCart className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-slate-400 font-bold text-xs tracking-[0.2em] uppercase mb-2">Nuevos Pedidos</h3>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{pedidosNuevos}</p>
          <div className="mt-4">
            <Link href="/admin/facturas" className="text-slate-900 font-bold text-sm hover:underline decoration-2 underline-offset-4 flex items-center gap-1 group">
              Ver pedidos <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${alertasStock > 0 ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30' : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'}`}>
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-slate-400 font-bold text-xs tracking-[0.2em] uppercase mb-2">Alertas de Stock</h3>
          <p className={`text-3xl font-black tracking-tight ${alertasStock > 0 ? 'text-rose-600' : 'text-slate-900'}`}>{alertasStock}</p>
          <div className="mt-4">
            {alertasStock > 0 ? (
              <Link href="/admin/productos" className="text-rose-600 font-bold text-sm hover:underline decoration-2 underline-offset-4 flex items-center gap-1 group">
                Revisar inventario <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            ) : (
              <span className="text-emerald-500 font-bold text-sm flex items-center gap-1">
                Stock saludable
              </span>
            )}
          </div>
        </div>

      </div>

      {/* Pedidos Recientes */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-8">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-900 uppercase tracking-wider text-sm">Últimos Pedidos</h3>
          <Link href="/admin/facturas" className="text-xs text-slate-500 font-bold tracking-widest hover:text-black uppercase">Ver todos</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">ID Pedido</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pedidosRecientes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No hay pedidos recientes.
                  </td>
                </tr>
              ) : (
                pedidosRecientes.map((factura) => (
                  <tr key={factura.id.toString()} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">#{factura.numero}</td>
                    <td className="px-6 py-4 text-slate-600">{factura.clientes.nombre}</td>
                    <td className="px-6 py-4 text-slate-500">{factura.created_at ? new Date(factura.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{formatter.format(Number(factura.valor))}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-black border border-slate-200">
                        {factura.estadosfacturas.nombre}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
