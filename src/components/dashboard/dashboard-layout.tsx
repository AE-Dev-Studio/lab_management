"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
      <main 
        className="transition-all duration-300"
        style={{ marginLeft: collapsed ? '5rem' : '18rem' }}
      >
        <div className="min-h-screen p-8">{children}</div>
      </main>
    </div>
  );
}
