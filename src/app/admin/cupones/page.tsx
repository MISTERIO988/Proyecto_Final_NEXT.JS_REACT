import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, Edit, Trash2, Ticket, CheckCircle2, XCircle, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCuponesPage() {
  const cupones = await prisma.cupones.findMany({
    orderBy: { created_at: "desc" }
  });

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  const now = new Date().setHours(0,0,0,0);
  
  const expirados = cupones.filter(c => c.fecha_expiracion && new Date(c.fecha_expiracion).getTime() < now);
  const activos = cupones.filter(c => c.activo && (!c.fecha_expiracion || new Date(c.fecha_expiracion).getTime() >= now));
  const inactivos = cupones.filter(c => !c.activo && (!c.fecha_expiracion || new Date(c.fecha_expiracion).getTime() >= now));

  const renderCuponesTable = (titulo: string, listado: typeof cupones) => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
        <h3 className="font-bold text-slate-800">{titulo} ({listado.length})</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Código</th>
              <th className="px-6 py-4">Descuento</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4">Usos</th>
              <th className="px-6 py-4">Expiración</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {listado.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  <p className="text-sm">No hay cupones en esta categoría.</p>
                </td>
              </tr>
            ) : (
              listado.map((cupon) => (
                <tr key={cupon.id.toString()} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="font-mono font-bold text-black bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                      {cupon.codigo}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">
                    {cupon.descuento_porcentaje}%
                  </td>
                  <td className="px-6 py-4">
                    {(() => {
                      const isExpired = cupon.fecha_expiracion && new Date(cupon.fecha_expiracion).getTime() < now;
                      if (isExpired) {
                        return (
                          <span className="inline-flex items-center gap-1 text-amber-500 font-medium">
                            <Clock className="w-4 h-4" /> Expirado
                          </span>
                        );
                      }
                      if (cupon.activo) {
                        return (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                            <CheckCircle2 className="w-4 h-4" /> Activo
                          </span>
                        );
                      }
                      return (
                        <span className="inline-flex items-center gap-1 text-rose-500 font-medium">
                          <XCircle className="w-4 h-4" /> Inactivo
                        </span>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {cupon.usos_actuales} / {cupon.limite_usos || '∞'}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {cupon.fecha_expiracion ? new Date(cupon.fecha_expiracion).toLocaleDateString() : 'Nunca'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 transition-opacity">
                      <Link
                        href={`/admin/cupones/${cupon.id}`}
                        className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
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
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Gestión de Cupones</h2>
          <p className="text-slate-500 text-sm">Crea y administra códigos de descuento</p>
        </div>
        <Link 
          href="/admin/cupones/nuevo"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-md shadow-slate-900/20"
        >
          <Plus className="w-5 h-5" />
          Crear Cupón
        </Link>
      </div>

      {cupones.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-12 text-center text-slate-500">
          <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-lg font-medium text-slate-700">No hay cupones creados</p>
          <p className="text-sm mt-1">Atrae clientes creando tu primer código de descuento.</p>
        </div>
      ) : (
        <>
          {renderCuponesTable("🟢 Cupones Activos", activos)}
          {renderCuponesTable("🔴 Cupones Inactivos", inactivos)}
          {renderCuponesTable("🟠 Cupones Expirados", expirados)}
        </>
      )}
    </div>
  );
}
