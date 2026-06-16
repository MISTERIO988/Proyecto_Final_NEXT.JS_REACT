import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ClientEditForm from "./ClientEditForm";

export const dynamic = "force-dynamic";

export default async function EditarClientePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const clienteId = BigInt(params.id);

  const cliente = await prisma.clientes.findUnique({
    where: { id: clienteId }
  });

  if (!cliente) {
    notFound();
  }

  // Prevent editing deleted clients
  if (cliente.email?.startsWith('deleted_')) {
    return (
      <div className="space-y-6">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-2xl">
          <h2 className="text-xl font-bold mb-2">Cliente Eliminado</h2>
          <p>No se puede editar un cliente que ha sido eliminado del sistema.</p>
          <Link href="/admin/clientes" className="mt-4 inline-block font-bold underline">Volver a Clientes</Link>
        </div>
      </div>
    );
  }

  // Serialize to pass to Client Component
  const clienteData = {
    id: cliente.id.toString(),
    nombre: cliente.nombre,
    email: cliente.email || '',
    telefono: cliente.telefono || '',
    direccion: cliente.direccion || '',
    rfc: cliente.rfc || ''
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Cabecera */}
      <div className="flex items-center gap-4 mb-6">
        <Link 
          href="/admin/clientes" 
          className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Editar Cliente</h2>
          <p className="text-slate-500 mt-1">Actualiza la información de contacto y facturación</p>
        </div>
      </div>

      <ClientEditForm cliente={clienteData} />
    </div>
  );
}
