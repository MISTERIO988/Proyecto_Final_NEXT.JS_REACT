"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Box, CalendarDays, ShieldCheck, CheckCircle, LifeBuoy, Shirt } from "lucide-react";

export default function Footer({ categorias = [] }: { categorias?: string[] }) {
  const pathname = usePathname();
  const isCleanPage = pathname.startsWith("/mi-cuenta") || pathname.startsWith("/carrito") || pathname.startsWith("/checkout");
  
  if (pathname === "/login" || pathname.startsWith("/admin") || isCleanPage || pathname.startsWith("/recibo")) return null;

  return (
    <>
      {/* Sección de Características (Tarjetas) */}
      <section className="bg-[#0a0f1c] pt-16 pb-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Tarjeta 1 */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/50 hover:bg-slate-800/80 group">
              <div className="w-12 h-12 bg-slate-900 text-slate-300 group-hover:text-white group-hover:scale-110 transition-all rounded-full flex items-center justify-center mb-4 shadow-inner border border-slate-700">
                <Box className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-sm mb-1">Envío Gratis</h4>
              <p className="text-xs text-slate-400">En pedidos mayores a $2,000</p>
            </div>
            
            {/* Tarjeta 2 */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/50 hover:bg-slate-800/80 group">
              <div className="w-12 h-12 bg-slate-900 text-blue-400 group-hover:text-blue-300 group-hover:scale-110 transition-all rounded-full flex items-center justify-center mb-4 shadow-inner border border-slate-700">
                <CalendarDays className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-sm mb-1">Plazo de Envíos</h4>
              <p className="text-xs text-slate-400">1-3 días laborables</p>
            </div>

            {/* Tarjeta 3 */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/50 hover:bg-slate-800/80 group">
              <div className="w-12 h-12 bg-slate-900 text-emerald-400 group-hover:text-emerald-300 group-hover:scale-110 transition-all rounded-full flex items-center justify-center mb-4 shadow-inner border border-slate-700">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-sm mb-1">100% Seguro</h4>
              <p className="text-xs text-slate-400">Portal de pagos encriptado</p>
            </div>

            {/* Tarjeta 4 */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/50 hover:bg-slate-800/80 group">
              <div className="w-12 h-12 bg-slate-900 text-amber-400 group-hover:text-amber-300 group-hover:scale-110 transition-all rounded-full flex items-center justify-center mb-4 shadow-inner border border-slate-700">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-sm mb-1">100% Garantía</h4>
              <p className="text-xs text-slate-400">Garantía de fábrica directa</p>
            </div>

            {/* Tarjeta 5 */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/50 hover:bg-slate-800/80 group md:col-span-3 lg:col-span-1">
              <div className="w-12 h-12 bg-slate-900 text-rose-400 group-hover:text-rose-300 group-hover:scale-110 transition-all rounded-full flex items-center justify-center mb-4 shadow-inner border border-slate-700">
                <LifeBuoy className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-sm mb-1">Soporte Técnico</h4>
              <p className="text-xs text-slate-400">Asistencia y ayuda 24/7</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Principal */}
      <footer className="bg-[#0a0f1c] pt-8 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            
            {/* Columna 1: Info de la Tienda */}
            <div>
              <Link href="/" className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900">
                  <Shirt className="w-6 h-6" />
                </div>
                <span className="text-2xl font-black text-white tracking-tight uppercase">Tienda<span className="text-slate-500">Deportiva</span></span>
              </Link>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Descubre el mejor equipamiento deportivo con nosotros. Innovación, calidad y el mejor servicio a tu alcance. Tu próximo triunfo empieza aquí.
              </p>
              <div className="flex items-center gap-3">
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </a>
              </div>
            </div>

            {/* Columna 2: Explorar */}
            <div>
              <h3 className="text-white font-bold tracking-wider text-sm mb-6 uppercase">Explorar</h3>
              <ul className="space-y-4">
                <li><Link href="/" className="text-slate-400 hover:text-white transition-colors text-sm">Inicio</Link></li>
                {categorias.map(cat => (
                  <li key={cat}>
                    <Link href={`/?categoria=${encodeURIComponent(cat)}#catalogo`} className="text-slate-400 hover:text-white transition-colors text-sm">
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Columna 3: Soporte */}
            <div>
              <h3 className="text-white font-bold tracking-wider text-sm mb-6 uppercase">Soporte</h3>
              <ul className="space-y-4">
                <li><Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Centro de Ayuda</Link></li>
                <li><Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Términos de Servicio</Link></li>
                <li><Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Política de Privacidad</Link></li>
                <li><Link href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Devoluciones</Link></li>
              </ul>
            </div>

            {/* Columna 4: Suscripción */}
            <div>
              <h3 className="text-white font-bold tracking-wider text-sm mb-6 uppercase">Suscríbete</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Recibe las últimas ofertas y novedades deportivas directo a tu correo.
              </p>
              <form className="flex flex-col gap-3">
                <input 
                  type="email" 
                  placeholder="Tu correo electrónico" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all"
                />
                <button 
                  type="button" 
                  className="w-full bg-white hover:bg-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm font-bold transition-all"
                >
                  Suscribirme
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-500 text-xs">
              © {new Date().getFullYear()} Tienda Deportiva 2026. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-xs mr-2">Pagos seguros con:</span>
              <div className="px-2 py-1 bg-slate-800 rounded border border-slate-700 text-slate-400 text-[10px] font-bold tracking-widest">VISA</div>
              <div className="px-2 py-1 bg-slate-800 rounded border border-slate-700 text-slate-400 text-[10px] font-bold tracking-widest">MC</div>
              <div className="px-2 py-1 bg-slate-800 rounded border border-slate-700 text-slate-400 text-[10px] font-bold tracking-widest">PAY</div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
