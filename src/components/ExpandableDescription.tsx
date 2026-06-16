"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function ExpandableDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);

  // If text is short, just show it
  if (!text || text.length < 200) {
    return (
      <div className="mb-10">
        <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Descripción del Producto</h3>
        <p className="text-slate-500 text-base leading-relaxed whitespace-pre-wrap">
          {text || "Un excelente producto para tus necesidades tecnológicas."}
        </p>
      </div>
    );
  }

  return (
    <div className="mb-10">
      <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Descripción del Producto</h3>
      
      <div className={`relative transition-all duration-300 ${expanded ? '' : 'max-h-32 overflow-hidden'}`}>
        <p className="text-slate-500 text-base leading-relaxed whitespace-pre-wrap">
          {text}
        </p>
        
        {/* Fade out effect at the bottom when collapsed */}
        {!expanded && (
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
        )}
      </div>

      <button 
        onClick={() => setExpanded(!expanded)} 
        className="mt-2 text-slate-900 hover:text-indigo-800 text-sm font-bold flex items-center gap-1 transition-colors"
      >
        {expanded ? (
          <>Mostrar menos <ChevronUp className="w-4 h-4" /></>
        ) : (
          <>Mostrar más <ChevronDown className="w-4 h-4" /></>
        )}
      </button>
    </div>
  );
}
