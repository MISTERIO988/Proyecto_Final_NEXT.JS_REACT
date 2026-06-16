import { prisma } from "@/lib/prisma";
import VentasChart from "@/components/VentasChart";
import PrintButton from "@/components/PrintButton";
import DateRangeSelector from "@/components/DateRangeSelector";
import TopProductos from "@/components/TopProductos";
import { TrendingUp, Calendar, ShoppingBag, Receipt, TicketPercent } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminEstadisticasPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const rango = typeof searchParams?.rango === "string" ? searchParams.rango : "7d";

  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  let fechaInicio: Date | undefined = new Date();
  fechaInicio.setHours(0, 0, 0, 0);
  let rangoTexto = "";

  if (rango === "7d") {
    fechaInicio.setDate(hoy.getDate() - 6); // Last 7 days including today
    rangoTexto = "Últimos 7 Días";
  } else if (rango === "30d") {
    fechaInicio.setDate(hoy.getDate() - 29);
    rangoTexto = "Últimos 30 Días";
  } else if (rango === "mes") {
    fechaInicio.setDate(1);
    rangoTexto = "Este Mes";
  } else if (rango === "historico") {
    fechaInicio = undefined;
    rangoTexto = "Todo el Histórico";
  }

  // Traer facturas del rango
  const facturas = await prisma.facturas.findMany({
    where: {
      ...(fechaInicio ? { created_at: { gte: fechaInicio, lte: hoy } } : {}),
      deleted_at: null
    },
    orderBy: { created_at: "asc" }
  });

  // KPIs
  let ingresosTotales = 0;
  let descuentosTotales = 0;
  const totalPedidos = facturas.length;
  let cuponesUsados = 0;

  const ventasPorDia: Record<string, number> = {};

  // Inicializar días vacíos para 7d y 30d
  if (rango === "7d" || rango === "30d") {
    const days = rango === "7d" ? 7 : 30;
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(hoy.getDate() - i);
      const dateStr = d.toLocaleDateString('es-MX', { month: 'short', day: 'numeric' });
      ventasPorDia[dateStr] = 0;
    }
  }

  facturas.forEach(factura => {
    const valor = Number(factura.valor);
    const descuento = Number(factura.descuento_aplicado);
    ingresosTotales += valor;
    descuentosTotales += descuento;
    if (factura.cupon_id) cuponesUsados++;

    if (factura.created_at) {
      const formatterOptions: Intl.DateTimeFormatOptions = rango === "historico" 
        ? { year: 'numeric', month: 'short' } 
        : { month: 'short', day: 'numeric' };
      const dateStr = new Date(factura.created_at).toLocaleDateString('es-MX', formatterOptions);
      
      if (ventasPorDia[dateStr] !== undefined) {
        ventasPorDia[dateStr] += valor;
      } else {
        ventasPorDia[dateStr] = valor;
      }
    }
  });

  const ticketPromedio = totalPedidos > 0 ? ingresosTotales / totalPedidos : 0;

  const chartData = Object.keys(ventasPorDia).map(fecha => ({
    fecha,
    total: ventasPorDia[fecha]
  }));

  // Obtener top productos
  const pedidos = await prisma.pedidos.findMany({
    where: {
      facturas: {
        ...(fechaInicio ? { created_at: { gte: fechaInicio, lte: hoy } } : {}),
        deleted_at: null
      },
      productos: {
        deleted_at: null
      }
    },
    include: { productos: true }
  });

  const productosMap: Record<string, { id: string, nombre: string, imagen: string | null, cantidad: number, total: number }> = {};
  pedidos.forEach(pedido => {
    const pId = pedido.idproducto.toString();
    if (!productosMap[pId] && pedido.productos) {
      productosMap[pId] = {
        id: pId,
        nombre: pedido.productos.nombre,
        imagen: pedido.productos.imagen,
        cantidad: 0,
        total: 0
      };
    }
    if (productosMap[pId]) {
      productosMap[pId].cantidad += pedido.cantidad;
      productosMap[pId].total += Number(pedido.subtotal);
    }
  });

  const topProductos = Object.values(productosMap)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5);

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Estadísticas y Reportes</h2>
          <p className="text-slate-500 text-sm">Análisis de rendimiento ({rangoTexto})</p>
        </div>
        <div className="flex items-center gap-3">
          <DateRangeSelector />
          <PrintButton />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 print:grid-cols-4 gap-4">
        <div className="bg-slate-900 rounded-2xl shadow-md p-6 text-white flex flex-col justify-center print:border print:border-slate-200 print:bg-white print:text-slate-900">
          <div className="flex items-center gap-2 text-indigo-200 print:text-slate-500 font-medium mb-2 text-sm">
            <TrendingUp className="w-4 h-4" />
            Ingresos Totales
          </div>
          <p className="text-3xl font-black">{formatter.format(ingresosTotales)}</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-slate-500 font-medium mb-2 text-sm">
            <ShoppingBag className="w-4 h-4" />
            Total Pedidos
          </div>
          <p className="text-3xl font-black text-slate-800">{totalPedidos}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-slate-500 font-medium mb-2 text-sm">
            <Receipt className="w-4 h-4" />
            Ticket Promedio
          </div>
          <p className="text-3xl font-black text-slate-800">{formatter.format(ticketPromedio)}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center relative overflow-hidden">
          <div className="flex items-center gap-2 text-slate-500 font-medium mb-2 text-sm relative z-10">
            <TicketPercent className="w-4 h-4" />
            Descuentos Otorgados
          </div>
          <p className="text-3xl font-black text-emerald-600 relative z-10">{formatter.format(descuentosTotales)}</p>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <TicketPercent className="w-32 h-32" />
          </div>
        </div>
      </div>

      <div className="flex flex-col print:flex-col lg:grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:col-span-2 print:w-full print:break-inside-avoid">
          <h3 className="font-bold text-slate-800 mb-6">Gráfico de Ventas</h3>
          <VentasChart data={chartData} />
        </div>
        
        <div className="lg:col-span-1 print:w-3/4 print:mx-auto print:break-inside-avoid">
          <TopProductos productos={topProductos} />
        </div>
      </div>
    </div>
  );
}
