import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Users, Mail, Phone, MapPin, Eye, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminClientesPage() {
  const clientes = await prisma.clientes.findMany({
    orderBy: { created_at: "desc" },
    include: {
      facturas: true // Para contar pedidos
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Clientes Registrados</h2>
          <p className="text-slate-500 text-sm">Gestiona la información de los clientes de tu tienda</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Contacto</th>
                <th className="px-6 py-4">Ubicación</th>
                <th className="px-6 py-4">Pedidos</th>
                <th className="px-6 py-4">Registro</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clientes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-lg font-medium text-slate-700">No hay clientes registrados aún</p>
                  </td>
                </tr>
              ) : (
                clientes.map((cliente) => (
                  <tr key={cliente.id.toString()} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-900 flex items-center justify-center font-bold">
                          {cliente.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 flex items-center gap-2">
                            {cliente.nombre}
                            {cliente.email?.startsWith('deleted_') && (
                              <span className="bg-rose-100 text-rose-700 text-[10px] uppercase font-black px-2 py-0.5 rounded-full">Eliminado</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400">RFC: {cliente.rfc}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {cliente.email && (
                          <p className="flex items-center gap-2 text-slate-600">
                            <Mail className="w-3.5 h-3.5 text-slate-400" /> {cliente.email}
                          </p>
                        )}
                        {cliente.telefono && (
                          <p className="flex items-center gap-2 text-slate-500 text-xs">
                            <Phone className="w-3.5 h-3.5 text-slate-400" /> {cliente.telefono}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {cliente.direccion ? (
                        <p className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate max-w-xs">{cliente.direccion}</span>
                        </p>
                      ) : (
                        <span className="text-slate-400 italic">No especificada</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-700">{cliente.facturas.length}</span> compras
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {cliente.created_at ? new Date(cliente.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          href={`/admin/clientes/${cliente.id}`}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="Ver Perfil"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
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
