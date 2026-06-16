import { prisma } from "@/lib/prisma";
import FacturaEditForm from "./FacturaEditForm";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditarFacturaPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  
  const [factura, formaspago, estadosfacturas] = await Promise.all([
    prisma.facturas.findUnique({
      where: { id: BigInt(params.id) },
      include: { clientes: true }
    }),
    prisma.formaspago.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.estadosfacturas.findMany({ orderBy: { nombre: 'asc' } })
  ]);

  if (!factura) notFound();

  // Serializador robusto para evitar errores con BigInt y Decimal
  const serializeData = (data: any) => {
    return JSON.parse(JSON.stringify(data, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    ));
  };

  const safeFactura = serializeData(factura);
  const safeFormasPago = serializeData(formaspago);
  const safeEstadosFacturas = serializeData(estadosfacturas);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Editar Factura #{factura.numero}</h2>
        <p className="text-slate-500 text-sm mt-1">Modifica el estado, la forma de pago o las notas adicionales</p>
      </div>

      <FacturaEditForm 
        factura={safeFactura} 
        formaspago={safeFormasPago} 
        estadosfacturas={safeEstadosFacturas} 
      />
    </div>
  );
}
