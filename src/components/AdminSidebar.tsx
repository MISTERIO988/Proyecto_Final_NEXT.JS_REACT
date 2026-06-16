"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  FileText, 
  Ticket, 
  BarChart3, 
  LogOut,
  Store,
  Shirt,
  ShieldCheck
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: "Panel de Control", href: "/admin", icon: LayoutDashboard },
    { name: "Productos", href: "/admin/productos", icon: Package },
    { name: "Facturas", href: "/admin/facturas", icon: FileText },
    { name: "Clientes", href: "/admin/clientes", icon: Users },
    { name: "Cupones", href: "/admin/cupones", icon: Ticket },
    { name: "Estadísticas", href: "/admin/estadisticas", icon: BarChart3 },
    { name: "Perfiles", href: "/admin/perfiles", icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-screen sticky top-0 flex flex-col shadow-2xl print:hidden">
      {/* Brand */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800 bg-black">
        <Link href="/admin" className="flex items-center gap-3 text-white font-black text-xl tracking-tighter hover:text-slate-300 transition-colors uppercase">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-lg">
            <Shirt className="w-5 h-5 text-black" />
          </div>
          <span>Tienda<span className="text-slate-500">Deportiva</span></span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <div className="mb-4 px-2 text-xs font-black uppercase tracking-wider text-slate-500">Gestión de Tienda</div>
        
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 group ${
                isActive 
                  ? "bg-white/10 text-white" 
                  : "hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`} />
              {item.name}
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"></div>}
            </Link>
          );
        })}
      </div>

      {/* Footer / Actions */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/30 space-y-2">
        <Link 
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200"
        >
          <Store className="w-5 h-5 text-slate-500" />
          Ver Tienda
        </Link>
        <button 
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-400/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
