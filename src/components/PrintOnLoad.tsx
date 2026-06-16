"use client";

import { useEffect } from "react";

export default function PrintOnLoad() {
  useEffect(() => {
    // Un pequeño retraso para asegurar que los estilos e imágenes se carguen
    const timer = setTimeout(() => {
      window.print();
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);

  return null;
}
