"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, ShoppingBag, Heart, CreditCard } from "lucide-react";

export default function SidebarNav() {
  const pathname = usePathname();

  const isLinkActive = (path: string) => {
    if (path === "/mi-cuenta") {
      return pathname === "/mi-cuenta";
    }
    return pathname?.startsWith(path);
  };

  const navItems = [
    { name: "Datos Personales", href: "/mi-cuenta", icon: User },
    { name: "Mis Pedidos", href: "/mi-cuenta/pedidos", icon: ShoppingBag },
    { name: "Mis Favoritos", href: "/mi-cuenta/favoritos", icon: Heart },
    { name: "Métodos de Pago", href: "/mi-cuenta/metodos-pago", icon: CreditCard },
  ];

  return (
    <nav className="space-y-2">
      {navItems.map((item) => {
        const isActive = isLinkActive(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              isActive
                ? "bg-slate-100 text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? "text-slate-900" : "text-slate-400"}`} />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
