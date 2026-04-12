"use client";

import {
  LayoutDashboard,
  FileText,
  History,
  Settings,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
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

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen bg-white border-r border-slate-200 transition-all duration-300 ${
        collapsed ? "w-20" : "w-72"
      }`}
    >
      <div className="flex h-full flex-col">
        {/* Logo Section */}
        <div className="flex h-24 items-center justify-between border-b border-slate-100 px-4">
          <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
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

        {/* Settings at bottom */}
        <div className="border-t border-slate-100 p-3">
          <button
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <Settings className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="font-medium">Settings</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
