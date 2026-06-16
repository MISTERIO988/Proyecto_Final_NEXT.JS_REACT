import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import AdminLayoutWrapper from "@/components/AdminLayoutWrapper";

export const metadata = {
  title: "Panel de Administración",
  description: "Gestión interna de la tienda",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Verificación de middleware: Si no está logueado o no es Admin (idperfil == 1)
  if (!session) {
    redirect("/login");
  }

  // Restringir el paso solo a administradores
  if ((session.user as any)?.idperfil != 1) {
    redirect("/");
  }
  
  return (
    <AdminLayoutWrapper
      sidebar={<AdminSidebar />}
      header={
        <header className="bg-white border-b border-slate-200 h-20 flex items-center px-8 sticky top-0 z-10 shadow-sm print:hidden">
          <h1 className="text-xl font-bold text-slate-800">Panel de Control</h1>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-sm text-right">
              <p className="font-bold text-slate-900">{session.user?.name}</p>
              <p className="text-xs text-slate-500 text-slate-900 font-semibold">Administrador</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-slate-800 flex items-center justify-center text-white font-bold shadow-md">
              {session.user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
      }
    >
      {children}
    </AdminLayoutWrapper>
  );
}
