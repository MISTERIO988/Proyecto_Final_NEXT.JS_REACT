import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AlertCircle } from "lucide-react";
import CreateProductForm from "./CreateProductForm";

export default async function NuevoProductoPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const resolvedSearchParams = await searchParams;
  const categoriasRaw = await prisma.productos.findMany({
    where: {
      deleted_at: null,
      stock: { gt: 0 }
    },
    select: { categoria: true },
    distinct: ['categoria']
  });
  const categorias = categoriasRaw
    .map(c => c.categoria)
    .filter((c): c is string => Boolean(c && c.trim() !== ""))
    .sort();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/productos" className="p-2 bg-white rounded-xl shadow-sm border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Añadir Nuevo Producto</h2>
          <p className="text-slate-500 text-sm">Completa los datos para registrar un producto en el inventario.</p>
        </div>
      </div>

      {resolvedSearchParams.error === "1" && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="font-medium text-sm">
            Ocurrió un error inesperado al guardar el producto. Verifica los datos e inténtalo nuevamente.
          </p>
        </div>
      )}

      <CreateProductForm categorias={categorias} />
    </div>
  );
}
