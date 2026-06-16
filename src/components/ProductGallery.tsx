"use client";

import { useState, useEffect } from "react";

export default function ProductGallery({ mainImage, gallery }: { mainImage: string | null, gallery: string[] }) {
  const initialImage = mainImage ? `/storage/${mainImage}` : null;
  const [activeImage, setActiveImage] = useState<string | null>(initialImage);

  // Unificamos la imagen principal y las fotos de la galería
  const allImages: string[] = [];
  if (mainImage) allImages.push(`/storage/${mainImage}`);
  if (gallery && Array.isArray(gallery)) {
    gallery.forEach(img => {
      if (img) allImages.push(`/storage/${img}`);
    });
  }

  // Carrusel Automático
  useEffect(() => {
    if (allImages.length <= 1) return;

    const timer = setInterval(() => {
      setActiveImage((current) => {
        const currentIndex = allImages.findIndex(img => img === current);
        const nextIndex = (currentIndex + 1) % allImages.length;
        return allImages[nextIndex];
      });
    }, 4000); // Cambia de imagen cada 4 segundos

    return () => clearInterval(timer);
  }, [allImages]);

  if (allImages.length === 0) {
    return (
      <div className="w-full aspect-square flex items-center justify-center text-slate-300 bg-slate-50/50 rounded-2xl border border-slate-100">
        Sin Imagen
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto">
      {/* Imagen Principal Activa */}
      <div className="w-full aspect-square bg-slate-50/50 rounded-3xl flex items-center justify-center p-8 overflow-hidden relative group border border-slate-100/50">
        <img 
          src={activeImage!} 
          alt="Producto" 
          className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
        />
      </div>

      {/* Miniaturas (si hay más de 1 imagen) */}
      {allImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {allImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImage(img)}
              onMouseEnter={() => setActiveImage(img)}
              className={`aspect-square rounded-2xl overflow-hidden bg-slate-50 border-2 transition-all duration-300 flex items-center justify-center p-2 ${
                activeImage === img ? 'border-slate-900 scale-105 shadow-sm' : 'border-transparent hover:border-slate-300'
              }`}
            >
              <img 
                src={img} 
                alt={`Thumbnail ${idx}`} 
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
