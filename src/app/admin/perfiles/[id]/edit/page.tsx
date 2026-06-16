import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";
import EditPerfilForm from "./EditPerfilForm";

export const dynamic = "force-dynamic";

export default async function EditPerfilPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  // Bloquear acceso a perfiles core (Administrador y Cliente)
  if (id === "1" || id === "2") {
    redirect("/admin/perfiles");
  }

  const perfil = await prisma.perfiles.findUnique({
    where: { id: BigInt(id) }
  });

  if (!perfil) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link 
          href="/admin/perfiles"
          className="p-2 hover:bg-slate-200 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-500" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Editar Perfil</h2>
          <p className="text-slate-500 text-sm mt-1">Modificando el rol: {perfil.nombre}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <EditPerfilForm id={perfil.id.toString()} initialNombre={perfil.nombre} />
      </div>
    </div>
  );
}
