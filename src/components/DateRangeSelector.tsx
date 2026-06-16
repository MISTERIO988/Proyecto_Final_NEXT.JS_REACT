"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Calendar } from "lucide-react";

export default function DateRangeSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const currentRango = searchParams.get("rango") || "7d";

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRango = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    params.set("rango", newRango);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm focus-within:ring-2 focus-within:ring-slate-900 focus-within:border-slate-900 transition-all">
      <Calendar className="w-5 h-5 text-slate-500" />
      <select
        value={currentRango}
        onChange={handleChange}
        className="bg-transparent border-none text-sm font-bold text-slate-700 focus:outline-none focus:ring-0 w-full cursor-pointer pr-4"
      >
        <option value="7d">Últimos 7 Días</option>
        <option value="30d">Últimos 30 Días</option>
        <option value="mes">Este Mes</option>
        <option value="historico">Todo el Histórico</option>
      </select>
    </div>
  );
}
