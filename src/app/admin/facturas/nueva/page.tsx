import { prisma } from "@/lib/prisma";
import FacturaForm from "./FacturaForm";

export const dynamic = "force-dynamic";

export default async function NuevaFacturaPage() {
  const [clientes, productos, formaspago, estadosfacturas] = await Promise.all([
    prisma.clientes.findMany({ 
      where: { NOT: { email: { startsWith: 'deleted_' } } },
      orderBy: { nombre: 'asc' } 
    }),
    prisma.productos.findMany({ where: { deleted_at: null }, orderBy: { nombre: 'asc' } }),
    prisma.formaspago.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.estadosfacturas.findMany({ orderBy: { nombre: 'asc' } })
  ]);

  // Serializador robusto para evitar errores con BigInt y Decimal
  const serializeData = (data: any) => {
    return JSON.parse(JSON.stringify(data, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    ));
  };

  const safeClientes = serializeData(clientes);
  const safeProductos = serializeData(productos);
  const safeFormasPago = serializeData(formaspago);
  const safeEstadosFacturas = serializeData(estadosfacturas);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Crear Nueva Factura</h2>
        <p className="text-slate-500 text-sm mt-1">Genera una venta manualmente seleccionando los productos</p>
      </div>

      <FacturaForm 
        clientes={safeClientes} 
        productos={safeProductos} 
        formaspago={safeFormasPago} 
        estadosfacturas={safeEstadosFacturas} 
      />
    </div>
  );
}
