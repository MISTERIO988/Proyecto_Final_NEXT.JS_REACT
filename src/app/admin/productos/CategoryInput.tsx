"use client";

import { useState } from "react";

export default function CategoryInput({ 
  defaultValue = "", 
  categorias = [] 
}: { 
  defaultValue?: string; 
  categorias: string[]; 
}) {
  // Determine if the default value is in the existing categories list.
  // If we're editing a product whose category is NOT in the list (e.g. it's the only product of that category),
  // we still want to show it. So we append it if missing.
  const allCategories = [...categorias];
  if (defaultValue && !allCategories.includes(defaultValue)) {
    allCategories.push(defaultValue);
    allCategories.sort();
  }

  const [val, setVal] = useState(defaultValue);
  const [isCustom, setIsCustom] = useState(false);

  return (
    <>
      {!isCustom ? (
        <select 
          name="categoria" 
          value={val} 
          required
          onChange={(e) => {
            if (e.target.value === "___NUEVA___") {
              setIsCustom(true);
              setVal("");
            } else {
              setVal(e.target.value);
            }
          }}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none cursor-pointer"
        >
          <option value="" disabled>-- Selecciona una categoría existente --</option>
          {allCategories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
          <option value="___NUEVA___" className="font-bold text-slate-900">
            + Escribir nueva categoría...
          </option>
        </select>
      ) : (
        <div className="flex items-center gap-2">
          <input 
            type="text" 
            name="categoria" 
            value={val}
            required
            onChange={(e) => setVal(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" 
            placeholder="Escribe la nueva categoría" 
            autoFocus
          />
          <button 
            type="button" 
            onClick={() => { 
              setIsCustom(false); 
              setVal(defaultValue); 
            }}
            className="text-sm font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-3 rounded-xl transition-all"
          >
            Volver
          </button>
        </div>
      )}
    </>
  );
}
