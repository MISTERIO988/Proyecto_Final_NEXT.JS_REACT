import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, Eye, Printer, CreditCard, Pencil, Plus, Trash2 } from "lucide-react";
import DeleteButton from "./DeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminFacturasPage() {
  const facturas = await prisma.facturas.findMany({
    where: { deleted_at: null },
    orderBy: { created_at: "desc" },
    include: {
      clientes: true,
      estadosfacturas: true,
      formaspago: true,
      cupones: true
    }
  });

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Facturas</h2>
          <p className="text-slate-500 mt-1">Historial de recibos y facturas generadas</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link 
            href="/admin/facturas/papelera" 
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-bold transition-all shadow-sm"
          >
            <Trash2 className="w-4 h-4" />
            <span>Papelera</span>
          </Link>
          <Link 
            href="/admin/facturas/reporte" 
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-50 border border-indigo-200 hover:border-indigo-300 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold transition-all shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Generar Reporte</span>
          </Link>
          <Link 
            href="/admin/facturas/nueva" 
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-sm shadow-indigo-200 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Factura</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto p-2">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-400 font-bold text-xs tracking-widest uppercase border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold">Nº Pedido</th>
                <th className="px-6 py-4 font-bold">Cliente</th>
                <th className="px-6 py-4 font-bold">Fecha</th>
                <th className="px-6 py-4 font-bold">Método Pago</th>
                <th className="px-6 py-4 font-bold">Total</th>
                <th className="px-6 py-4 font-bold">Estado</th>
                <th className="px-6 py-4 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {facturas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-lg font-medium text-slate-700">No hay facturas registradas</p>
                  </td>
                </tr>
              ) : (
                facturas.map((factura) => (
                  <tr key={factura.id.toString()} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-lg">#{factura.numero}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{factura.clientes.nombre}</p>
                      <p className="text-xs text-slate-400">{factura.clientes.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {factura.created_at ? new Date(factura.created_at).toLocaleDateString() : 'N/A'}
                      <br/>
                      <span className="text-xs">{factura.created_at ? new Date(factura.created_at).toLocaleTimeString() : ''}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white shadow-sm text-slate-700">
                        <CreditCard className="w-3 h-3" />
                        {factura.formaspago.nombre}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{formatter.format(Number(factura.valor))}</p>
                      {Number(factura.descuento_aplicado) > 0 && (
                        <p className="text-xs font-medium text-emerald-500 border border-emerald-200 bg-emerald-50 rounded px-1.5 inline-block mt-1">
                          Ahorro {formatter.format(Number(factura.descuento_aplicado))}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-slate-900"></div>
                        <span className="text-slate-700 uppercase tracking-wider">{factura.estadosfacturas.nombre}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          href={`/admin/facturas/${factura.id}`}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link 
                          href={`/admin/facturas/${factura.id}/editar`}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all hover:scale-110"
                          title="Editar Factura"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <Link 
                          href={`/admin/facturas/${factura.id}?print=true`}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all hover:scale-110"
                          title="Imprimir PDF"
                        >
                          <Printer className="w-4 h-4" />
                        </Link>
                        <DeleteButton id={factura.id.toString()} />
                      </div>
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
