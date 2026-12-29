'use client';

import React, { useEffect, useState } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  ChevronRight,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { cn, ROLE_LABELS } from '@/lib/utils';
import { useAuth } from '@/components/providers';
import type { UserRole } from '@/lib/demoData';
import { CommandPalette, type NavItem } from '@/components/layout/CommandPalette';

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['ALL'], group: 'Overview' },
  { href: '/companies', label: 'Companies', icon: Building2, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'ACCOUNTANT', 'CLIENT'], group: 'Overview' },
  { href: '/events', label: 'Events', icon: CalendarRange, roles: ['ALL'], group: 'Overview' },
  { href: '/vendors', label: 'Vendors', icon: Store, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'PROCUREMENT_MANAGER', 'ACCOUNTANT', 'VENDOR'], group: 'Operations' },
  { href: '/procurement', label: 'Procurement & POs', icon: ClipboardList, roles: ['SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'ACCOUNTANT', 'VENDOR'], group: 'Operations' },
  { href: '/deliveries', label: 'Deliveries', icon: Truck, roles: ['SUPER_ADMIN', 'ADMIN', 'PROCUREMENT_MANAGER', 'EVENT_MANAGER', 'OPERATIONS_STAFF', 'VENDOR'], group: 'Operations' },
  { href: '/participants', label: 'Participants & QR', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'OPERATIONS_STAFF', 'CLIENT'], group: 'Operations' },
  { href: '/travel', label: 'Travel & Stay', icon: Plane, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'OPERATIONS_STAFF'], group: 'Operations' },
  { href: '/tasks', label: 'Tasks & Kanban', icon: CheckSquare, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'PROCUREMENT_MANAGER', 'OPERATIONS_STAFF'], group: 'Operations' },
  { href: '/finance', label: 'Finance & Billing', icon: Wallet, roles: ['SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'CLIENT', 'VENDOR'], group: 'Finance & Insights' },
  { href: '/documents', label: 'Documents', icon: FolderOpen, roles: ['ALL'], group: 'Finance & Insights' },
  { href: '/reports', label: 'Reports (18 Qs)', icon: BarChart3, roles: ['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER', 'ACCOUNTANT', 'PROCUREMENT_MANAGER'], group: 'Finance & Insights' },
  { href: '/admin', label: 'Users & Audit', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'ADMIN'], group: 'Administration' },
];

const NAV_GROUPS = ['Overview', 'Operations', 'Finance & Insights', 'Administration'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, role, switchRole } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const visibleNav = NAV_ITEMS.filter(
    (item) => item.roles.includes('ALL') || item.roles.includes(role)
  );

  const activeNav = visibleNav.find((item) =>
    item.href === '/'
      ? pathname === '/'
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  const handleRoleSwitch = (nextRole: UserRole) => {
    switchRole(nextRole);
    toast.success(`Switched view to ${ROLE_LABELS[nextRole]}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} navItems={visibleNav} />

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-card transition-all duration-200 lg:static lg:translate-x-0',
          collapsed ? 'w-[68px]' : 'w-64',
          sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-emerald-700 text-white font-bold text-sm shadow-sm">
              EF
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-none text-foreground">EventFlow</p>
                <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-wider text-primary">
                  Enterprise ERP
                </p>
              </div>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:inline-flex"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4">
          {NAV_GROUPS.map((group) => {
            const items = visibleNav.filter((i) => i.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="space-y-0.5">
                {!collapsed && (
                  <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                    {group}
                  </p>
                )}
                {items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/'
                      ? pathname === '/'
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all',
                        collapsed && 'justify-center px-0',
                        active
                          ? 'bg-accent text-accent-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-primary" />
                      )}
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors',
                          active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                        )}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="border-t border-border p-3">
            <div className="rounded-xl border border-border/70 bg-muted/50 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Preview Role (RBAC)
              </p>
              <select
                aria-label="Switch Role"
                value={role}
                onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
                className="mt-1.5 w-full rounded-lg border border-input bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
              >
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/85 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb */}
            <div className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
              <Link href="/" className="hover:text-foreground transition-colors">
                EventFlow
              </Link>
              {activeNav && activeNav.href !== '/' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                  <span className="font-medium text-foreground">{activeNav.label}</span>
                </>
              )}
            </div>

            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="flex h-8 items-center gap-2 rounded-lg border border-input bg-muted/50 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:w-64 sm:justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search events, vendors, POs...</span>
              </span>
              <kbd className="hidden rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full border border-primary/20 bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground sm:inline-flex">
              {ROLE_LABELS[role]}
            </span>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Toggle theme"
              aria-label="Toggle theme"
            >
              {mounted && resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/admin"
              className="relative rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Notifications & Audit"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-card" />
            </Link>

            <div className="flex items-center gap-2 border-l border-border pl-2.5 sm:pl-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-slate-950 text-[11px] font-semibold text-white dark:from-teal-600 dark:to-emerald-700">
                {user.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-semibold leading-none text-foreground">{user.fullName}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{user.designation}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
