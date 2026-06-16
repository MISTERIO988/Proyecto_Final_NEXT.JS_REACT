import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, Printer, CreditCard, ArrowLeft } from "lucide-react";
import RestoreButton from "./RestoreButton";

export const dynamic = "force-dynamic";

export default async function PapeleraFacturasPage() {
  const facturas = await prisma.facturas.findMany({
    where: { deleted_at: { not: null } },
    orderBy: { deleted_at: "desc" },
    include: {
      clientes: true,
      estadosfacturas: true,
      formaspago: true,
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link 
              href="/admin/facturas" 
              className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h2 className="text-2xl font-black text-rose-600 tracking-tight uppercase">Papelera de Facturas</h2>
          </div>
          <p className="text-slate-500 mt-1">Facturas ocultas del sistema. Puedes restaurarlas en cualquier momento.</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        {facturas.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Papelera vacía</h3>
            <p className="text-slate-500 max-w-md">No hay ninguna factura en la papelera en este momento.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Factura</th>
                  <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Cliente</th>
                  <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Pago</th>
                  <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha Eliminación</th>
                  <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facturas.map((factura) => (
                  <tr key={factura.id.toString()} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center justify-center px-3 py-1 bg-slate-100 text-slate-700 font-bold text-sm rounded-lg">
                        #{factura.numero}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{factura.clientes.nombre}</div>
                      <div className="text-sm text-slate-500">{factura.clientes.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 bg-white">
                        <CreditCard className="w-3 h-3 text-slate-400" />
                        {factura.formaspago.nombre}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-slate-900">
                        ${Number(factura.valor).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-600 font-medium">
                        {factura.deleted_at ? new Date(factura.deleted_at).toLocaleDateString() : 'Desconocida'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          href={`/admin/facturas/${factura.id}?print=true`}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all hover:scale-110"
                          title="Imprimir PDF"
                        >
                          <Printer className="w-4 h-4" />
                        </Link>
                        <RestoreButton id={factura.id.toString()} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
