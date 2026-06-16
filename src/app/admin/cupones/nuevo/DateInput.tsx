"use client";

import { useState } from "react";

export default function DateInput({ defaultValue = "" }: { defaultValue?: string }) {
  const [dateStr, setDateStr] = useState(defaultValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    // val is always in YYYY-MM-DD format if valid, or empty, or extended year like YYYYY-MM-DD
    if (val) {
      const parts = val.split('-');
      if (parts.length > 0 && parts[0].length > 4) {
        // Enforce max 4 digits for the year
        parts[0] = parts[0].slice(0, 4);
        val = parts.join('-');
      }
    }
    setDateStr(val);
  };

  return (
    <input 
      type="date" 
      name="fecha_expiracion" 
      max="2099-12-31" 
      value={dateStr}
      onChange={handleChange}
      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-slate-900/20 focus:border-slate-900 focus:bg-white transition-all outline-none" 
    />
  );
}
