'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  CalendarRange,
  Store,
  ClipboardList,
  Truck,
  Users,
  Plane,
  CheckSquare,
  Wallet,
  FolderOpen,
  BarChart3,
  ShieldCheck,
  Bell,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { cn, ROLE_LABELS } from '@/lib/utils';
import { useAuth } from '@/components/providers';
import type { UserRole } from '@/lib/demoData';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['ALL'] },
  { href: '/companies', label: 'Companies', icon: Building2, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'ACCOUNTANT', 'CLIENT'] },
  { href: '/events', label: 'Events', icon: CalendarRange, roles: ['ALL'] },
  { href: '/vendors', label: 'Vendors', icon: Store, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'PROCUREMENT_MANAGER', 'ACCOUNTANT', 'VENDOR'] },
  { href: '/procurement', label: 'Procurement & POs', icon: ClipboardList, roles: ['SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'ACCOUNTANT', 'VENDOR'] },
  { href: '/deliveries', label: 'Deliveries', icon: Truck, roles: ['SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'EVENT_MANAGER', 'OPERATIONS_STAFF', 'VENDOR'] },
  { href: '/participants', label: 'Participants & QR', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'OPERATIONS_STAFF', 'CLIENT'] },
  { href: '/travel', label: 'Travel & Stay', icon: Plane, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'OPERATIONS_STAFF'] },
  { href: '/tasks', label: 'Tasks & Kanban', icon: CheckSquare, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'PROCUREMENT_MANAGER', 'OPERATIONS_STAFF'] },
  { href: '/finance', label: 'Finance & Billing', icon: Wallet, roles: ['SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CLIENT', 'VENDOR'] },
  { href: '/documents', label: 'Documents', icon: FolderOpen, roles: ['ALL'] },
  { href: '/reports', label: 'Reports (18 Qs)', icon: BarChart3, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'ACCOUNTANT', 'PROCUREMENT_MANAGER'] },
  { href: '/admin', label: 'Users & Audit', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'ADMIN'] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, role, switchRole } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => item.roles.includes('ALL') || item.roles.includes(role)
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-15 items-center justify-between border-b border-slate-100 px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white font-bold text-sm shadow-sm">
              EF
            </div>
            <div>
              <p className="text-sm font-bold leading-none text-slate-900">EventFlow</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-teal-700">
                Enterprise ERP
              </p>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-500">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                  active
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-teal-700' : 'text-slate-400')} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="rounded-lg bg-slate-50 p-2.5">
            <p className="text-[11px] font-medium text-slate-500">Preview Role (RBAC)</p>
            <select
              aria-label="Switch Role"
              value={role}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              {Object.entries(ROLE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search events, vendors, POs..."
                className="h-8 w-64 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-medium text-teal-800 sm:inline-flex">
              {ROLE_LABELS[role]}
            </span>
            <Link
              href="/admin"
              className="relative rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-teal-600" />
            </Link>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                {user.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-semibold leading-none text-slate-900">{user.fullName}</p>
                <p className="mt-0.5 text-[10px] text-slate-500">{user.designation}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
