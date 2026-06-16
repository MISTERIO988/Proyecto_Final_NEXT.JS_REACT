import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ShoppingBag, FileText, CreditCard, ChevronRight, Printer } from "lucide-react";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function PedidosPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.email) return null;

  // Buscar el cliente por email
  const cliente = await prisma.clientes.findFirst({
    where: { email: session.user.email }
  });

  let facturas: any[] = [];
  if (cliente) {
    facturas = await prisma.facturas.findMany({
      where: { idcliente: cliente.id },
      orderBy: { created_at: "desc" },
      include: {
        estadosfacturas: true,
        formaspago: true,
        pedidos: {
          include: {
            productos: true
          }
        }
      }
    });
  }

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 sm:p-10 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <ShoppingBag className="w-6 h-6 text-slate-900" />
            Historial de Pedidos
          </h1>
          <p className="text-slate-500 mt-2">Revisa todas tus compras y accede a los recibos de cada una.</p>
        </div>
      </div>

      <div className="p-8 sm:p-10">
        {facturas.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
            <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">Aún no tienes pedidos</h3>
            <p className="text-slate-500 mb-6">Parece que no has realizado ninguna compra en nuestra tienda.</p>
            <Link href="/#catalogo" className="inline-block bg-slate-900 hover:bg-black text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-slate-900/20">
              Ir de Compras
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {facturas.map((factura) => (
              <div key={factura.id.toString()} className="border border-slate-200 rounded-2xl overflow-hidden group">
                {/* Cabecera del Pedido */}
                <div className="bg-slate-50 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 flex-1">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Pedido Realizado</p>
                      <p className="text-sm font-medium text-slate-900">
                        {factura.created_at ? new Date(factura.created_at).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total</p>
                      <p className="text-sm font-bold text-slate-900">
                        {formatter.format(Number(factura.valor))}
                      </p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Método de Pago</p>
                      <p className="text-sm font-medium text-slate-900 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" />
                        {factura.formaspago?.nombre || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nº Pedido</p>
                      <p className="text-sm font-medium text-slate-900">#{factura.numero}</p>
                    </div>
                  </div>
                </div>

                {/* Contenido del Pedido */}
                <div className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                      Estado: 
                      <span className={`px-3 py-1 rounded-lg text-sm ${factura.estadosfacturas?.nombre === 'Pagado' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-900 bg-slate-100'}`}>
                        {factura.estadosfacturas?.nombre || 'Procesando'}
                      </span>
                    </h4>
                    
                    <a 
                      href={`/recibo/${factura.id.toString()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-indigo-300 hover:text-slate-900 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm group"
                    >
                      <Printer className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
                      Ver Recibo
                    </a>
                  </div>
                  
                  <div className="space-y-4">
                    {factura.pedidos.map((pedido: any) => (
                      <div key={pedido.id.toString()} className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-xl flex-shrink-0 flex items-center justify-center p-2">
                          {pedido.productos?.imagen ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={`/storage/${pedido.productos.imagen}`} alt={pedido.productos.nombre} className="w-full h-full object-contain mix-blend-multiply" />
                          ) : (
                            <ShoppingBag className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                        <div className="flex-1">
                          <Link href={`/producto/${pedido.idproducto}`} className="font-bold text-slate-900 hover:text-slate-900 transition-colors line-clamp-1">
                            {pedido.productos?.nombre || 'Producto no encontrado'}
                          </Link>
                          <p className="text-sm text-slate-500 mt-1">Cantidad: {pedido.cantidad}</p>
                          <p className="text-sm font-bold text-slate-900 mt-1">{formatter.format(Number(pedido.precio_unitario))}</p>
                        </div>
                        <Link href={`/producto/${pedido.idproducto}`} className="hidden sm:flex items-center justify-center p-2 bg-slate-50 hover:bg-slate-100 hover:text-slate-900 text-slate-400 rounded-lg transition-colors">
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      </div>
                    ))}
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
