import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shirt, MapPin, Phone, Mail } from "lucide-react";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";

export default async function FacturaDetallePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const factura = await prisma.facturas.findUnique({
    where: { id: BigInt(params.id) },
    include: {
      clientes: true,
      estadosfacturas: true,
      formaspago: true,
      cupones: true,
      pedidos: {
        include: {
          productos: true
        }
      }
    }
  });

  if (!factura) {
    notFound();
  }

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  // Calcular subtotal de pedidos antes de descuentos
  const subtotalPedidos = factura.pedidos.reduce((acc, p) => acc + Number(p.subtotal), 0);
  const totalFactura = Number(factura.valor);
  const descuento = Number(factura.descuento_aplicado);

  return (
    <div className="max-w-4xl mx-auto space-y-6 print:m-0 print:p-0 print:max-w-none">
      {/* Botones Superiores - No se imprimen */}
      <div className="flex justify-between items-center print:hidden mb-8">
        <Link 
          href="/admin/facturas"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Facturas
        </Link>
        <PrintButton />
      </div>

      {/* Contenedor de la Factura */}
      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 md:p-12 print:shadow-none print:border-none print:p-0">
        
        {/* Cabecera Factura */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-slate-900 print:bg-transparent print:border-2 print:border-slate-900 rounded-2xl flex items-center justify-center shadow-lg print:shadow-none">
              <Shirt className="w-8 h-8 text-white print:text-slate-900" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">TIENDA<span className="text-indigo-600">DEPORTIVA</span></h1>
              <p className="text-sm font-medium text-slate-500 mt-1 tracking-widest uppercase">Factura Oficial</p>
            </div>
          </div>
          <div className="text-left md:text-right">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter">#{factura.numero}</h2>
            <p className="text-slate-500 text-sm mt-1">
              Emitida el {factura.created_at ? new Date(factura.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
            </p>
            <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border border-slate-200 bg-slate-50 text-slate-700">
              <div className="w-2 h-2 rounded-full bg-slate-900 mr-2"></div>
              {factura.estadosfacturas.nombre}
            </div>
          </div>
        </div>

        {/* Información del Cliente y Pago */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div>
            <h3 className="text-xs font-bold text-slate-400 tracking-[0.2em] uppercase mb-4">Facturar A:</h3>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <p className="font-black text-lg text-slate-900 mb-2">{factura.clientes.nombre}</p>
              
              <div className="space-y-2 text-sm text-slate-600">
                {factura.clientes.email && (
                  <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" /> {factura.clientes.email}</p>
                )}
                {factura.clientes.telefono && (
                  <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /> {factura.clientes.telefono}</p>
                )}
                {factura.clientes.direccion && (
                  <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {factura.clientes.direccion}</p>
                )}
                {factura.clientes.rfc && (
                  <p className="mt-4 pt-4 border-t border-slate-200"><span className="font-bold text-slate-900">RFC:</span> {factura.clientes.rfc}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 tracking-[0.2em] uppercase mb-4">Detalles de Pago:</h3>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 h-full">
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Método de Pago</span>
                  <span className="font-bold text-slate-900">{factura.formaspago.nombre}</span>
                </div>
                {factura.cupon_id && factura.cupones && (
                  <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                    <span className="text-slate-500 font-medium">Cupón Aplicado</span>
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">{factura.cupones.codigo}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de Productos */}
        <div className="mb-10 overflow-hidden rounded-2xl border border-slate-100">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-400 font-bold text-xs tracking-widest uppercase border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold">Producto</th>
                <th className="px-6 py-4 font-bold text-center">Cant.</th>
                <th className="px-6 py-4 font-bold text-right">Precio Unitario</th>
                <th className="px-6 py-4 font-bold text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {factura.pedidos.map((pedido) => (
                <tr key={pedido.id.toString()}>
                  <td className="px-6 py-4">
                    <span className="font-bold text-slate-900">{pedido.productos.nombre}</span>
                    <br/>
                    <span className="text-xs text-slate-400">Cod: {pedido.productos.codigo_barras || 'N/A'}</span>
                  </td>
                  <td className="px-6 py-4 text-center font-medium text-slate-600">
                    {pedido.cantidad}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-slate-600">
                    {formatter.format(Number(pedido.precio_unitario))}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900">
                    {formatter.format(Number(pedido.subtotal))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totales */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <div className="w-full md:w-1/2 text-sm text-slate-500">
            <p className="mb-2"><span className="font-bold text-slate-900">Notas Adicionales:</span></p>
            {factura.detalles ? (
              <div 
                className="bg-slate-50 p-4 rounded-xl border border-slate-100 prose prose-sm max-w-none text-slate-600"
                dangerouslySetInnerHTML={{ __html: factura.detalles }}
              />
            ) : (
              <p className="bg-slate-50 p-4 rounded-xl border border-slate-100">Sin notas adicionales.</p>
            )}
          </div>
          
          <div className="w-full md:w-1/3 space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 font-medium">Subtotal</span>
              <span className="font-bold text-slate-900">{formatter.format(subtotalPedidos)}</span>
            </div>
            
            {descuento > 0 && (
              <div className="flex justify-between items-center text-sm text-emerald-600">
                <span className="font-medium">Descuento</span>
                <span className="font-bold">-{formatter.format(descuento)}</span>
              </div>
            )}
            
            <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
              <span className="text-base font-black text-slate-900 uppercase tracking-wider">Total</span>
              <span className="text-2xl font-black text-slate-900 tracking-tighter">{formatter.format(totalFactura)}</span>
            </div>
          </div>
        </div>

        {/* Footer Impresión */}
        <div className="mt-16 pt-8 border-t border-slate-100 text-center text-slate-400 text-sm">
          <p className="font-bold text-slate-900 mb-1 uppercase tracking-widest">¡Gracias por tu compra!</p>
          <p>Si tienes alguna duda con esta factura, por favor contáctanos.</p>
        </div>

      </div>
    </div>
  );
}
