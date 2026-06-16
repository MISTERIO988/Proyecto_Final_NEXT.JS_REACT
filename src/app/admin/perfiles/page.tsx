import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, Edit, ShieldAlert, ShieldCheck } from "lucide-react";
import DeletePerfilButton from "./DeletePerfilButton";

export const dynamic = "force-dynamic";

export default async function AdminPerfilesPage() {
  const perfiles = await prisma.perfiles.findMany({
    orderBy: {
      id: "asc"
    },
    include: {
      _count: {
        select: { users: true }
      }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Perfiles</h2>
          <p className="text-slate-500 text-sm mt-1">Gestiona los roles y permisos del sistema</p>
        </div>
        <Link 
          href="/admin/perfiles/nuevo"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold transition-all shadow-xl shadow-slate-900/20 hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          Añadir Perfil
        </Link>
      </div>

      <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-slate-100">
        <div className="overflow-x-auto p-2">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-400 font-bold text-xs tracking-widest uppercase border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold">ID</th>
                <th className="px-6 py-4 font-bold">Nombre del Perfil</th>
                <th className="px-6 py-4 font-bold text-center">Usuarios Asignados</th>
                <th className="px-6 py-4 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {perfiles.map((perfil) => {
                // Perfiles protegidos del sistema
                const isSystemProfile = perfil.id.toString() === "1" || perfil.id.toString() === "2";

                return (
                  <tr key={perfil.id.toString()} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 text-slate-500 font-medium">#{perfil.id.toString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{perfil.nombre}</span>
                        {isSystemProfile && (
                          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                            <ShieldAlert className="w-3 h-3" />
                            Sistema
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 bg-slate-100 text-slate-700 rounded-lg font-bold text-xs">
                        {perfil._count.users}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 transition-opacity">
                        {isSystemProfile ? (
                          <span className="p-2 text-slate-300 cursor-not-allowed" title="Perfil del sistema (Bloqueado)">
                            <Edit className="w-4 h-4" />
                          </span>
                        ) : (
                          <Link 
                            href={`/admin/perfiles/${perfil.id}/edit`}
                            className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                        )}
                        <DeletePerfilButton id={perfil.id.toString()} disabled={isSystemProfile} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {perfiles.length === 0 && (
            <div className="p-12 text-center text-slate-500">
              <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-lg font-medium text-slate-700">No hay perfiles registrados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
