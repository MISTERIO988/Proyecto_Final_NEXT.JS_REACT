import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreditCard } from "lucide-react";
import CardForm from "./CardForm";
import DeleteCardButton from "./DeleteCardButton";

export const dynamic = "force-dynamic";

export default async function MetodosPagoPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.id) return null;

  const metodos = await prisma.metodo_pagos.findMany({
    where: { user_id: BigInt(session.user.id) },
    orderBy: { created_at: "desc" }
  });

  const getCardGradient = (marca: string) => {
    switch (marca.toUpperCase()) {
      case "VISA": return "from-blue-900 to-blue-800";
      case "MASTERCARD": return "from-rose-600 to-orange-500";
      case "AMEX": return "from-cyan-900 to-blue-900";
      default: return "from-slate-900 to-slate-800";
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 sm:p-10 border-b border-slate-100">
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
          <CreditCard className="w-6 h-6 text-slate-900" />
          Métodos de Pago
        </h1>
        <p className="text-slate-500 mt-2">Gestiona tus tarjetas guardadas para un pago más rápido.</p>
      </div>

      <div className="p-8 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Tarjetas Guardadas */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Tarjetas Guardadas</h3>
            
            {metodos.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-3xl border border-slate-100">
                <CreditCard className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">No tienes tarjetas guardadas.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {metodos.map((metodo) => (
                  <div key={metodo.id.toString()} className={`flex items-center justify-between p-6 sm:p-8 bg-gradient-to-r ${getCardGradient(metodo.marca)} text-white rounded-3xl shadow-xl relative overflow-hidden group transition-all hover:scale-[1.02]`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
                    <div className="relative z-10 flex-1">
                      <div className="flex justify-between items-center mb-6">
                        <p className="text-white/90 font-black tracking-wider italic text-2xl drop-shadow-sm">{metodo.marca}</p>
                        <p className="text-white/80 text-xs font-bold tracking-widest uppercase bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm shadow-sm">Vence: {metodo.mes_expiracion}/{metodo.anio_expiracion}</p>
                      </div>
                      
                      <div className="flex items-center gap-4 text-2xl font-mono tracking-widest mb-2 drop-shadow-md">
                        <span className="opacity-50">••••</span>
                        <span className="opacity-50">••••</span>
                        <span className="opacity-50">••••</span>
                        <span>{metodo.ultimos_cuatro}</span>
                      </div>
                      <p className="text-xs text-slate-300 uppercase tracking-widest mt-4 opacity-80">{metodo.nombre_titular}</p>
                    </div>
                    
                    <div className="relative z-10 opacity-0 group-hover:opacity-100 transition-opacity ml-6 flex items-center justify-center">
                      <DeleteCardButton cardId={metodo.id.toString()} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Agregar Nueva Tarjeta */}
          <div>
            <CardForm />
          </div>

        </div>
      </div>
    </div>
  );
}
