import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { LogOut } from "lucide-react";
import SidebarNav from "@/components/SidebarNav";

export const metadata = {
  title: "Mi Cuenta - TiendaSistema 2026",
};

export default async function MiCuentaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  // If user is admin, redirect to admin
  if ((session.user as any).idperfil === "1") {
    redirect("/admin");
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar */}
          <aside className="w-full md:w-64 flex-shrink-0">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sticky top-28">
              <div className="flex items-center gap-4 mb-8 pb-8 border-b border-slate-100">
                <div className="w-12 h-12 bg-slate-200 text-slate-900 rounded-full flex items-center justify-center font-bold text-xl">
                  {session.user.name?.charAt(0) || "U"}
                </div>
                <div>
                  <p className="font-bold text-slate-900 line-clamp-1">{session.user.name}</p>
                  <p className="text-xs text-slate-500 line-clamp-1">{session.user.email}</p>
                </div>
              </div>

              <SidebarNav />
            </div>
          </aside>

          {/* Contenido principal */}
          <main className="flex-1">
            {children}
          </main>
          
        </div>
      </div>
    </div>
  );
}
