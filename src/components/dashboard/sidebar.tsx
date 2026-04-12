"use client";

import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  History,
  Settings,
  Plus,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  Clock,
  Shield,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const baseNavItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Templates", href: "/dashboard/templates", icon: FileText },
  { name: "Records", href: "/dashboard/records", icon: History },
];

interface SidebarProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

export function Sidebar({ collapsed, onCollapse }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [sessionExpiry, setSessionExpiry] = useState<Date | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>("");

  // Build nav items based on role
  const navItems = userRole === "admin" 
    ? [...baseNavItems, { name: "Admin", href: "/dashboard/admin", icon: Shield }]
    : baseNavItems;

  useEffect(() => {
    // Get user info from localStorage
    const name = localStorage.getItem("user_name");
    const role = localStorage.getItem("user_role");
    if (name) setUserName(name);
    if (role) setUserRole(role);

    // Calculate session expiry (12 hours from login)
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("session_token="));
    if (token) {
      // Decode JWT to get expiry
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const expiry = new Date(payload.exp * 1000);
        setSessionExpiry(expiry);
      } catch {
        // Fallback: assume 12 hours from now
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + 12);
        setSessionExpiry(expiry);
      }
    }
  }, []);

  useEffect(() => {
    if (!sessionExpiry) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = sessionExpiry.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining("Expired");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeRemaining(`${hours}h ${minutes}m`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [sessionExpiry]);

  const handleLogout = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("session_token="))
        ?.split("=")[1];

      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear local storage and cookies
      localStorage.removeItem("user_name");
      localStorage.removeItem("user_role");
      document.cookie =
        "session_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      router.push("/login");
    }
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen bg-white border-r border-slate-200 transition-all duration-300 overflow-y-auto ${
        collapsed ? "w-20" : "w-72"
      }`}
    >
      <div className="flex h-full flex-col">
        {/* Logo Section */}
        <div className="flex h-24 items-center justify-between border-b border-slate-100 px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 overflow-hidden"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
              <Image
                src="/logo-removebg-preview.png"
                alt="Lab Logo"
                fill
                className="object-contain"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  Dr Noor Medical
                </p>
                <p className="truncate text-xs text-slate-500">Research Lab</p>
              </div>
            )}
          </Link>
          <button
            onClick={() => onCollapse(!collapsed)}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Create New Button */}
        <div className="p-4">
          <Link
            href="/dashboard/templates"
            className={`flex items-center gap-3 rounded-2xl bg-blue-600 px-4 py-3 text-white transition hover:bg-blue-700 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <Plus className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="font-medium">New Report</span>}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Session Timer */}
        {!collapsed && (
          <div className="px-4 py-3 border-t border-slate-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {userName || "Technician"}
                </p>
                <p className="text-xs text-slate-500 capitalize">
                  {userRole || "Staff"}
                </p>
              </div>
            </div>
            
            {/* Session Timer */}
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {timeRemaining === "Expired" ? (
                  <span className="text-red-600 font-medium">Session expired</span>
                ) : (
                  <>Expires in {timeRemaining}</>
                )}
              </span>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <div className="border-t border-slate-100 p-3">
          <button
            onClick={handleLogout}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-red-600 transition hover:bg-red-50 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
