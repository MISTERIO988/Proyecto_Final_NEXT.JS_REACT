import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { Store, Calendar, CreditCard, User, MapPin } from "lucide-react";

export default async function ReciboPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.email) redirect("/login");

  const facturaId = BigInt(id);

  const user = await prisma.users.findUnique({
    where: { email: session.user.email }
  });

  const cliente = await prisma.clientes.findFirst({
    where: { email: session.user.email }
  });

  if (!cliente || !user) redirect("/mi-cuenta/pedidos");

  const factura = await prisma.facturas.findFirst({
    where: { id: facturaId, idcliente: cliente.id },
    include: {
      estadosfacturas: true,
      formaspago: true,
      cupones: true,
      pedidos: {
        include: { productos: true }
      }
    }
  });

  if (!factura) redirect("/mi-cuenta/pedidos");

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="min-h-screen bg-slate-50 py-10 print:bg-white print:py-0">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Acciones No Imprimibles */}
        <div className="mb-8 flex justify-between items-center print:hidden">
          <a href="/mi-cuenta/pedidos" className="text-slate-500 hover:text-slate-900 font-medium transition-colors">
            &larr; Volver a Mis Pedidos
          </a>
          <PrintButton label="Imprimir este Recibo" />
        </div>

        {/* Hoja del Recibo */}
        <div className="bg-white p-10 sm:p-14 rounded-3xl shadow-xl border border-slate-200 print:shadow-none print:border-none print:p-0">
          
          {/* Cabecera */}
          <div className="flex justify-between items-start border-b-2 border-slate-100 pb-8 mb-8">
            <div>
              <div className="flex items-center gap-2 text-slate-900 mb-2">
                <div className="bg-slate-900 text-white p-2 rounded-xl print:bg-transparent print:text-slate-900 print:p-0">
                  <Store className="w-6 h-6 print:w-8 print:h-8" />
                </div>
                <h1 className="text-2xl font-black tracking-tight">Tienda Deportiva</h1>
              </div>
              <p className="text-slate-500 text-sm">Tu tienda de artículos deportivos.</p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-slate-200 uppercase tracking-widest mb-1">RECIBO</p>
              <p className="font-bold text-slate-800 text-lg">#{factura.numero}</p>
            </div>
          </div>

          {/* Info del Cliente y Pedido */}
          <div className="grid grid-cols-2 gap-8 mb-10">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Cliente</p>
              <p className="font-bold text-slate-800">{cliente.nombre}</p>
              <p className="text-sm text-slate-500">{cliente.email}</p>
              <p className="text-sm text-slate-500">{cliente.telefono}</p>
              {cliente.rfc && <p className="text-sm text-slate-500">RFC: {cliente.rfc}</p>}
            </div>
            <div className="text-right">
              <div className="mb-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 inline-flex items-center gap-1.5 justify-end w-full"><Calendar className="w-3.5 h-3.5" /> Fecha de Emisión</p>
                <p className="font-medium text-slate-800">
                  {factura.created_at ? new Date(factura.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 inline-flex items-center gap-1.5 justify-end w-full"><CreditCard className="w-3.5 h-3.5" /> Método de Pago</p>
                <p className="font-medium text-slate-800">{factura.formaspago?.nombre || 'Tarjeta'}</p>
              </div>
            </div>
          </div>

          {/* Dirección */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-10">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Dirección de Envío</p>
            <p className="text-sm font-medium text-slate-700">{cliente.direccion}</p>
          </div>

          {/* Tabla de Artículos */}
          <table className="w-full text-left mb-8">
            <thead>
              <tr className="border-b-2 border-slate-100">
                <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-widest">Artículo</th>
                <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Cant.</th>
                <th className="py-3 pr-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Precio Unit.</th>
                <th className="py-3 pl-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {factura.pedidos.map((pedido: any) => (
                <tr key={pedido.id.toString()} className="border-b border-slate-100 last:border-0 print:break-inside-avoid">
                  <td className="py-4">
                    <p className="font-bold text-slate-800 text-sm">{pedido.productos?.nombre || 'Producto'}</p>
                  </td>
                  <td className="py-4 text-center text-slate-600 text-sm">{pedido.cantidad}</td>
                  <td className="py-4 pr-4 text-right text-slate-600 text-sm">{formatter.format(Number(pedido.precio_unitario))}</td>
                  <td className="py-4 pl-4 text-right font-bold text-slate-800">{formatter.format(Number(pedido.subtotal))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totales */}
          <div className="flex justify-end">
            <div className="w-1/2">
              <div className="flex justify-between py-2 text-slate-500">
                <span>Subtotal</span>
                <span>{formatter.format(Number(factura.valor) + Number(factura.descuento_aplicado))}</span>
              </div>
              
              {Number(factura.descuento_aplicado) > 0 && (
                <div className="flex justify-between py-2 text-rose-500 font-medium">
                  <span>Descuento ({factura.cupones?.codigo || 'Cupón'})</span>
                  <span>-{formatter.format(Number(factura.descuento_aplicado))}</span>
                </div>
              )}

              <div className="flex justify-between py-2 text-slate-500 border-b border-slate-100">
                <span>Envío</span>
                <span className="text-emerald-600">Gratis</span>
              </div>
              <div className="flex justify-between py-4 text-xl font-black text-slate-900">
                <span>Total Pagado</span>
                <span className="text-slate-900">{formatter.format(Number(factura.valor))}</span>
              </div>
            </div>
          </div>

          {/* Footer del recibo */}
          <div className="mt-16 pt-8 border-t border-slate-100 text-center print:break-inside-avoid">
            <p className="text-sm font-bold text-slate-800 mb-1">¡Gracias por tu compra!</p>
            <p className="text-xs text-slate-500">Si tienes alguna pregunta sobre este recibo, contáctanos a soporte@tiendadeportiva.com</p>
          </div>

        </div>
      </div>
    </div>
  );
}
