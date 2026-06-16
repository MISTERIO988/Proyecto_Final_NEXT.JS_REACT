"use client";

import Link from "next/link";
import { Search, Shirt } from "lucide-react";
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function Navbar({ categorias = [] }: { categorias?: string[] }) {
  const { data: session, status } = useSession();
  const items = useCartStore((state) => state.items);
  const [cartCount, setCartCount] = useState(0);
  const pathname = usePathname();
  const isCleanPage = pathname.startsWith("/mi-cuenta") || pathname.startsWith("/carrito") || pathname.startsWith("/checkout");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  useEffect(() => {
    setCartCount(items.reduce((count, item) => count + item.cantidad, 0));
  }, [items]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const data = await res.json();
            setSearchResults(data);
            setShowResults(true);
          }
        } catch (e) {
          console.error(e);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  if (pathname === "/login" || pathname.startsWith("/admin") || pathname.startsWith("/recibo")) return null;

  return (
    <>
      <nav className="border-b border-slate-100 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div className="flex items-center gap-12">
            <Link href="/" className="flex items-center gap-3 group">
              <Shirt className="w-8 h-8 text-black group-hover:rotate-12 transition-transform" strokeWidth={1.5} />
              <span className="font-black text-2xl tracking-tighter text-black uppercase">
                Tienda<span className="text-slate-500">Deportiva</span>
              </span>
            </Link>

            {!isCleanPage && (
            <div className="hidden lg:flex items-center gap-2 relative">
              <div className="relative">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => { if(searchResults.length > 0) setShowResults(true) }}
                  onBlur={() => setTimeout(() => setShowResults(false), 200)}
                  placeholder="Buscar por nombre, categoría..." 
                  className="w-80 bg-slate-50 text-slate-900 border-none rounded-full py-2.5 pl-12 pr-4 focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all text-sm outline-none font-medium"
                />
                <svg className="w-5 h-5 text-slate-400 absolute left-4 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>

              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
                  {searchResults.map((item: any) => (
                    <Link key={item.id} href={`/producto/${item.id}`} className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                      <div className="w-10 h-10 bg-slate-100 rounded flex-shrink-0 flex items-center justify-center">
                        {item.imagen ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`/storage/${item.imagen}`} alt={item.nombre} className="w-full h-full object-contain mix-blend-multiply" />
                        ) : null}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 line-clamp-1">{item.nombre}</p>
                        <p className="text-xs text-slate-500">${item.precio_venta.toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            )}
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            
            <Link href="/carrito" className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 sm:px-5 sm:py-2.5 rounded-full font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2 transform hover:-translate-y-0.5">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="bg-white text-slate-900 text-xs font-black rounded-full h-5 w-5 flex items-center justify-center ml-1">{cartCount}</span>
              )}
            </Link>

            <div className="w-px h-8 bg-slate-200 mx-1 hidden sm:block"></div>

            {status === "authenticated" ? (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link 
                  href={(session?.user as any)?.idperfil === "1" ? "/admin" : "/mi-cuenta"} 
                  className="flex items-center gap-3 hover:bg-slate-50 py-1.5 px-2 sm:px-3 rounded-xl transition-all border border-transparent hover:border-slate-200"
                >
                  <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                    {session.user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:flex flex-col">
                    <span className="font-bold text-sm text-slate-900 leading-tight">
                      {(session?.user as any)?.idperfil === "1" ? "Panel Admin" : "Mi Cuenta"}
                    </span>
                    <span className="text-xs text-slate-500 font-medium truncate max-w-[100px]">
                      Hola, {session.user?.name?.split(" ")[0]}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  title="Cerrar sesión"
                >
                  <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                </button>
              </div>
            ) : (
              <Link href="/login" className="bg-slate-100 hover:bg-slate-200 text-slate-900 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold transition-all text-sm sm:text-base flex items-center gap-2">
                <svg className="w-5 h-5 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                <span className="hidden sm:inline">Iniciar Sesión</span>
                <span className="sm:hidden">Entrar</span>
              </Link>
            )}
          </div>
          </div>
        </div>
      </nav>

      {/* Barra Anclaje Categorías (Sticky) */}
      {!isCleanPage && (
      <div className="bg-white/80 backdrop-blur border-b border-slate-200 sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 py-4 overflow-x-auto no-scrollbar w-full">
            <span className="text-xs font-black uppercase text-slate-400 tracking-widest flex-shrink-0">Explorar:</span>
            {categorias.map(cat => (
              <Link key={cat} href={`/?categoria=${encodeURIComponent(cat)}#catalogo`} className="text-sm font-bold text-slate-700 hover:text-slate-900 whitespace-nowrap transition-colors">
                {cat}
              </Link>
            ))}
            {categorias.length === 0 && (
              <span className="text-sm text-slate-400">Cargando categorías...</span>
            )}
          </div>
        </div>
      </div>
      )}
    </>
  );
}
