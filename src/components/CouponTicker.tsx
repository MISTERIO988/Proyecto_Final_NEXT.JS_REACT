"use client";

import { TicketPercent } from "lucide-react";
import { usePathname } from "next/navigation";

type Cupon = {
  id: string;
  codigo: string;
  descuento_porcentaje: number;
  categoria_aplicable: string | null;
};

export default function CouponTicker({ cupones }: { cupones: Cupon[] }) {
  const pathname = usePathname();
  
  // Solo mostrar en la página principal
  if (pathname !== "/") return null;

  // Duplicamos la lista para que el marquee sea infinito y continuo
  const duplicated = [...cupones, ...cupones, ...cupones];

  return (
    <div className="bg-slate-900 text-slate-50 overflow-hidden py-2.5 relative flex items-center shadow-inner border-b border-slate-800">
      {/* Gradient fade effect on the sides */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none" />
      
      <div className="flex animate-[ticker_30s_linear_infinite] w-max items-center">
        {duplicated.map((cupon, idx) => (
          <div key={`${cupon.id}-${idx}`} className="flex items-center mx-8 whitespace-nowrap">
            <TicketPercent className="w-4 h-4 mr-2 text-slate-400" />
            <span className="font-bold text-white tracking-wide">{cupon.codigo}</span>
            <span className="mx-3 text-slate-500">•</span>
            <span className="font-medium">
              Aprovecha un <strong className="text-amber-300">{cupon.descuento_porcentaje}% DE DESCUENTO</strong>
              {cupon.categoria_aplicable ? ` en ${cupon.categoria_aplicable}` : ' en toda la tienda'}
            </span>
          </div>
        ))}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
      `}} />
    </div>
  );
}
