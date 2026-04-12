"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "./sidebar";
import { MobileSidebar } from "./mobile-sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("");
  const [timeRemaining, setTimeRemaining] = useState("");

  useEffect(() => {
    const name = localStorage.getItem("user_name");
    const role = localStorage.getItem("user_role");
    if (name) setUserName(name);
    if (role) setUserRole(role);

    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("session_token="));
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const expiry = new Date(payload.exp * 1000);
        const now = new Date();
        const diff = expiry.getTime() - now.getTime();
        if (diff > 0) {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          setTimeRemaining(`${hours}h ${minutes}m`);
        } else {
          setTimeRemaining("Expired");
        }
      } catch {
        setTimeRemaining("12h");
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header & Sidebar */}
      <MobileSidebar 
        userName={userName} 
        userRole={userRole} 
        timeRemaining={timeRemaining} 
      />

      {/* Desktop Sidebar - Hidden on mobile, fixed position */}
      <div className="hidden lg:block">
        <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
      </div>

      {/* Main Content - Push right on desktop */}
      <main 
        className={`
          transition-all duration-300 min-h-screen pt-16 lg:pt-0
          lg:ml-72
          ${collapsed ? 'lg:ml-20' : 'lg:ml-72'}
        `}
      >
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
