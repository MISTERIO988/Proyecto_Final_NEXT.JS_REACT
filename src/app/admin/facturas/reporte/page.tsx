import { prisma } from "@/lib/prisma";
import PrintOnLoad from "@/components/PrintOnLoad";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReporteFacturasPage() {
  const facturas = await prisma.facturas.findMany({
    where: { deleted_at: null },
    orderBy: { created_at: "desc" },
    include: {
      clientes: true,
      estadosfacturas: true,
      formaspago: true,
      cupones: true,
    }
  });

  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  const totalFacturado = facturas.reduce((acc, curr) => acc + Number(curr.valor), 0);
  const now = new Date();

  return (
    <>
      <div className="bg-white min-h-screen text-slate-900 p-8 max-w-5xl mx-auto">
        <PrintOnLoad />
        
        {/* Botón Volver - Solo visible en pantalla */}
        <div className="print:hidden mb-8">
          <Link 
            href="/admin/facturas"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold bg-slate-100 px-4 py-2 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a Facturas
          </Link>
        </div>

      {/* Header del Reporte */}
      <div className="flex justify-between items-end border-b-4 pb-4 mb-8" style={{ borderColor: '#0a0f1c' }}>
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase" style={{ color: '#0a0f1c' }}>Tienda Deportiva</h1>
          <p className="text-slate-500 text-sm mt-1">Reporte Administrativo Confidencial</p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold tracking-wider uppercase" style={{ color: '#0f172a' }}>Reporte de Facturas</h2>
          <p className="text-slate-500 text-sm mt-1">Generado el {now.toLocaleDateString()} {now.toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Tabla de Datos */}
      <table className="w-full text-left text-sm mb-8 border-collapse">
        <thead>
          <tr className="text-white" style={{ backgroundColor: '#0a0f1c' }}>
            <th className="px-4 py-3 font-bold border border-slate-800 w-24"># FACTURA</th>
            <th className="px-4 py-3 font-bold border border-slate-800">CLIENTE</th>
            <th className="px-4 py-3 font-bold border border-slate-800">DETALLES</th>
            <th className="px-4 py-3 font-bold border border-slate-800 w-24 text-center">ESTADO</th>
            <th className="px-4 py-3 font-bold border border-slate-800 w-28 text-right">VALOR</th>
            <th className="px-4 py-3 font-bold border border-slate-800 w-28 text-center">ARCHIVO</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {facturas.map((factura) => (
            <tr key={factura.id.toString()} className="even:bg-slate-50">
              <td className="px-4 py-3 font-bold text-slate-800 border border-slate-200">
                FAC-{factura.numero}
              </td>
              <td className="px-4 py-3 border border-slate-200">
                <p className="font-bold text-slate-900">{factura.clientes.nombre}</p>
                <p className="text-xs text-slate-500">{factura.clientes.email}</p>
              </td>
              <td className="px-4 py-3 border border-slate-200 text-slate-600 text-xs max-w-[200px] overflow-hidden">
                {factura.detalles ? factura.detalles.replace(/<[^>]+>/g, '') : <span className="text-slate-400 italic">Sin detalles adicionales</span>}
              </td>
              <td className="px-4 py-3 border border-slate-200 text-center">
                <span className="font-bold text-emerald-600 text-xs uppercase tracking-wider">
                  {factura.estadosfacturas.nombre}
                </span>
              </td>
              <td className="px-4 py-3 border border-slate-200 text-right font-bold text-slate-800">
                <div>{formatter.format(Number(factura.valor))}</div>
                {Number(factura.descuento_aplicado) > 0 && (
                  <div className="mt-1">
                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                      Cupón: {factura.cupones?.codigo} (-{formatter.format(Number(factura.descuento_aplicado))})
                    </span>
                  </div>
                )}
              </td>
              <td className="px-4 py-3 border border-slate-200 text-center">
                {factura.archivo ? (
                  <div className="inline-flex flex-col items-center gap-1">
                    <img src={`/storage/${factura.archivo}`} className="max-h-8 w-auto rounded border border-slate-200" alt="Archivo" />
                  </div>
                ) : (
                  <span className="text-slate-400 text-xs italic">Sin imagen</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Footer del Reporte */}
      <div className="flex justify-end mb-16">
        <div className="flex items-center border-2 rounded-lg overflow-hidden bg-white" style={{ borderColor: '#0a0f1c' }}>
          <div className="px-6 py-4 bg-slate-50 text-slate-700 font-bold tracking-wider">
            TOTAL FACTURADO:
          </div>
          <div className="px-6 py-4 text-white font-black text-2xl" style={{ backgroundColor: '#0a0f1c' }}>
            {formatter.format(totalFacturado)}
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 border-t border-slate-200 pt-6">
        <p className="font-bold text-slate-500 mb-1">Tienda Deportiva | Sistema de Gestión de Ventas y Facturación</p>
        <p>Página 1</p>
      </div>
      
      {/* Estilos para forzar el fondo y colores al imprimir */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          @page {
            margin: 1.5cm;
          }
        }
      `}} />
    </div>
    </>
  );
}
