"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import toast from "react-hot-toast";

// Swiper
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, EffectCoverflow, Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";

// Ya no necesitamos la lista manual de PASTEL_COLORS ni la función de hash
// porque los colores ahora vienen de la base de datos (IA Vibrant)
// Solo dejaremos un color por defecto en caso de que algún producto viejo no lo tenga.
const DEFAULT_PASTEL = "bg-[#f8fafc]";

export default function HeroSlider({ destacados }: { destacados: any[] }) {
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  if (destacados.length === 0) return null;

  return (
    <div className="relative bg-white w-full min-h-[450px] md:min-h-[550px] flex items-center justify-center overflow-hidden pt-12 md:pt-12 pb-6 md:pb-8">
      
      <div className="w-full relative px-0 h-full flex flex-col justify-center">
        
        <Swiper
          modules={[EffectCoverflow, Navigation, Autoplay]}
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          slidesPerView="auto"
          initialSlide={Math.floor(destacados.length / 2)}
          loop={true}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          coverflowEffect={{
            rotate: 0,
            stretch: 100, // Acerca las tarjetas inactivas
            depth: 250, // Efecto de profundidad
            modifier: 1,
            slideShadows: false,
          }}
          onSwiper={setSwiperInstance}
          className="w-full pt-16 pb-20 !overflow-visible"
        >
          {destacados.map((producto) => {
            // Usamos el color de fondo generado por IA desde la base de datos
            // Si el color no viene con un prefijo 'bg-', lo pasamos como estilo inline
            const hasBgClass = producto.color_fondo && producto.color_fondo.startsWith("bg-");
            
            return (
              <SwiperSlide key={producto.id.toString()} className="w-[90vw] md:w-[750px] lg:w-[950px] xl:w-[1100px]">
                {({ isActive }) => (
                  <div className={`transition-all duration-700 ease-out ${isActive ? "scale-100 opacity-100" : "scale-90 opacity-40"}`}>
                    
                    {/* Tarjeta Ancha Premium */}
                    <div 
                      className={`relative w-full min-h-[400px] md:h-[450px] ${hasBgClass ? producto.color_fondo : (!producto.color_fondo ? DEFAULT_PASTEL : '')} rounded-[2.5rem] md:rounded-[3.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] flex flex-col md:flex-row items-center justify-between p-8 md:p-16 transition-colors duration-500 overflow-visible border border-slate-100/50`}
                      style={!hasBgClass && producto.color_fondo ? { backgroundColor: producto.color_fondo } : {}}
                    >
                      
                      {/* Información (Izquierda en desktop, Centro en móvil) */}
                      <div className="z-20 relative w-full md:w-[55%] text-center md:text-left pt-28 md:pt-0 pb-12 md:pb-8 md:pl-8">
                        <p className="text-xs md:text-sm font-black uppercase tracking-[0.25em] text-slate-400 mb-2 opacity-80">
                          {producto.categoria || "EDICIÓN EXCLUSIVA"}
                        </p>
                        <Link href={`/producto/${producto.id}`} className="block">
                          <h2 className="text-3xl md:text-4xl font-black text-slate-800 uppercase leading-[1.1] mb-4 hover:text-slate-900 transition-colors line-clamp-3">
                            {producto.nombre}
                          </h2>
                        </Link>
                        
                        <div className="mt-4 mb-8">
                          <span className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter">
                            ${Number(producto.precio_venta).toFixed(2)}
                          </span>
                        </div>
                        
                        <div className="mt-2 flex justify-center md:justify-start">
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              addItem({ id: producto.id, nombre: producto.nombre, precio: Number(producto.precio_venta), imagen: producto.imagen, cantidad: 1 });
                              toast.success('Agregado al carrito');
                            }}
                            className="bg-slate-900 text-white px-10 py-4 rounded-full font-bold text-sm uppercase tracking-[0.15em] hover:bg-slate-900 hover:scale-105 hover:shadow-xl hover:shadow-slate-900/20 transition-all duration-300"
                          >
                            Comprar Ahora
                          </button>
                        </div>
                      </div>

                      {/* Imagen del Producto Flotante (Derecha en desktop, Arriba en móvil) */}
                      <div className="absolute top-[-100px] md:top-1/2 left-1/2 md:left-auto md:right-[20px] lg:right-[60px] -translate-x-1/2 md:translate-x-0 md:-translate-y-1/2 w-[280px] sm:w-[380px] md:w-[450px] lg:w-[580px] z-30 flex items-center justify-center pointer-events-none">
                        {producto.imagen && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={`/storage/${producto.imagen}`}
                            alt={producto.nombre}
                            className={`w-[110%] max-h-full object-contain filter drop-shadow-[-20px_30px_25px_rgba(0,0,0,0.35)] transition-all duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]
                              ${isActive ? 'scale-[1.1] md:scale-[1.15] -rotate-[12deg] md:-translate-y-6 pointer-events-auto cursor-pointer hover:scale-[1.20] hover:-rotate-[15deg]' : 'scale-[0.8] rotate-0 translate-y-12 opacity-0'}
                            `}
                            onClick={() => {
                              if (isActive) window.location.href = `/producto/${producto.id}`;
                            }}
                          />
                        )}
                      </div>

                    </div>
                  </div>
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>

        {/* Botones de Navegación "Anterior / Siguiente" en Español */}
        <div className="absolute bottom-2 md:bottom-6 left-0 w-full px-6 md:px-16 lg:px-24 z-20 flex justify-between items-center text-xs md:text-sm font-black tracking-[0.25em] text-slate-400 uppercase">
          <button 
            onClick={() => swiperInstance?.slidePrev()} 
            className="flex items-center gap-4 hover:text-slate-900 transition-colors w-[35%] md:w-[30%] group"
          >
            <div className="h-[2px] bg-slate-300 w-full group-hover:bg-slate-900 transition-all duration-500 origin-right scale-x-50 group-hover:scale-x-100"></div>
            <span>Anterior</span>
          </button>
          
          <button 
            onClick={() => swiperInstance?.slideNext()} 
            className="flex items-center gap-4 hover:text-slate-900 transition-colors w-[35%] md:w-[30%] justify-end group"
          >
            <span>Siguiente</span>
            <div className="h-[2px] bg-slate-300 w-full group-hover:bg-slate-900 transition-all duration-500 origin-left scale-x-50 group-hover:scale-x-100"></div>
          </button>
        </div>
        
      </div>
    </div>
  );
}
