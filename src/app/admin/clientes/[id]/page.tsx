import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin, Receipt, Calendar, CreditCard } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PerfilClientePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const clienteId = BigInt(params.id);

  const cliente = await prisma.clientes.findUnique({
    where: { id: clienteId },
    include: {
      facturas: {
        include: {
          estadosfacturas: true,
          formaspago: true,
          pedidos: {
            include: { productos: true }
          }
        },
        orderBy: { created_at: "desc" }
      }
    }
  });

  if (!cliente) {
    notFound();
  }

  const isDeleted = cliente.email?.startsWith('deleted_');
  const realEmail = isDeleted ? cliente.email?.split('_').slice(2).join('_') : cliente.email;

  const totalGastado = cliente.facturas.reduce((acc, factura) => {
    if (factura.estadosfacturas.nombre.toLowerCase() !== 'cancelada') {
      return acc + Number(factura.valor);
    }
    return acc;
  }, 0);

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex items-center gap-4 mb-6">
        <Link 
          href="/admin/clientes" 
          className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            Perfil del Cliente
            {isDeleted && (
              <span className="bg-rose-100 text-rose-700 text-xs uppercase font-black px-3 py-1 rounded-full">Cuenta Eliminada</span>
            )}
          </h2>
          <p className="text-slate-500 mt-1">Auditoría detallada e historial de compras</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tarjeta de Información */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 text-center">
            <div className="w-24 h-24 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-4xl mx-auto mb-4">
              {cliente.nombre.charAt(0).toUpperCase()}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">{cliente.nombre}</h3>
            <p className="text-slate-500 text-sm mb-6">RFC: {cliente.rfc || 'No especificado'}</p>
            
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Compras</p>
                <p className="text-xl font-black text-slate-900">{cliente.facturas.length}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Gastado</p>
                <p className="text-xl font-black text-indigo-600">{formatter.format(totalGastado)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-4 uppercase tracking-widest text-xs">Información de Contacto</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-sm">
                <Mail className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-900">{realEmail || 'Sin correo'}</p>
                  <p className="text-xs text-slate-500">Correo electrónico</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Phone className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-900">{cliente.telefono || 'Sin teléfono'}</p>
                  <p className="text-xs text-slate-500">Teléfono</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-900 leading-relaxed">{cliente.direccion || 'Sin dirección'}</p>
                  <p className="text-xs text-slate-500 mt-1">Ubicación</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-900">{cliente.created_at ? new Date(cliente.created_at).toLocaleDateString() : 'Desconocida'}</p>
                  <p className="text-xs text-slate-500">Fecha de registro</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Historial de Facturas (Auditoría) */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-slate-400" />
                Historial de Compras (Auditoría)
              </h3>
            </div>
            
            <div className="flex-1 overflow-x-auto">
              {cliente.facturas.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center justify-center h-full">
                  <Receipt className="w-12 h-12 text-slate-200 mb-3" />
                  <p className="text-slate-500">El cliente aún no ha realizado ninguna compra.</p>
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-white text-slate-400 font-bold text-xs uppercase tracking-wider border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Factura</th>
                      <th className="px-6 py-4">Fecha</th>
                      <th className="px-6 py-4">Monto</th>
                      <th className="px-6 py-4">Estado</th>
                      <th className="px-6 py-4 text-right">Ver</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {cliente.facturas.map((factura) => (
                      <tr key={factura.id.toString()} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-900">#{factura.numero}</span>
                          <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                            <CreditCard className="w-3 h-3" /> {factura.formaspago.nombre}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {factura.created_at ? new Date(factura.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-black text-slate-900">{formatter.format(Number(factura.valor))}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-slate-200 bg-slate-50 text-slate-600">
                            {factura.estadosfacturas.nombre}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link 
                            href={`/admin/facturas/${factura.id}`}
                            className="inline-flex items-center justify-center px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 font-bold text-xs rounded-lg transition-colors"
                          >
                            Detalles
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
