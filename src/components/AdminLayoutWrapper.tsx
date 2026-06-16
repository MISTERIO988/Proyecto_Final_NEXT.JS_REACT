"use client";

import { usePathname } from "next/navigation";
import React from "react";

export default function AdminLayoutWrapper({
  sidebar,
  header,
  children
}: {
  sidebar: React.ReactNode;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isReport = pathname.includes('/reporte');

  if (isReport) {
    return <div className="bg-white min-h-screen">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {sidebar}
      <main className="flex-1 h-screen overflow-y-auto print:h-auto print:overflow-visible">
        {header}
        <div className="p-8 print:p-0">
          {children}
        </div>
      </main>
    </div>
  );
}
