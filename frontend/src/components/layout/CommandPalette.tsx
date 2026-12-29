'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  Building2,
  CalendarRange,
  ClipboardList,
  Search,
  Store,
  ArrowRight,
  Moon,
  Sun,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { DEMO_COMPANIES, DEMO_EVENTS, DEMO_POS, DEMO_VENDORS } from '@/lib/demoData';
import { formatINR } from '@/lib/utils';

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
  group: string;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: NavItem[];
}

export function CommandPalette({ open, onOpenChange, navItems }: CommandPaletteProps) {
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  if (!open) return null;

  const navigate = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 pt-[14vh] backdrop-blur-sm animate-in fade-in"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Global Command Palette" className="flex flex-col">
          <div className="flex items-center border-b border-border px-3.5">
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus
              placeholder="Jump to module, event, company, vendor, or PO..."
              className="flex h-12 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[360px] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-xs text-muted-foreground">
              No matching results found.
            </Command.Empty>

            <Command.Group
              heading="Navigation"
              className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.href}
                    value={`${item.label} ${item.group}`}
                    onSelect={() => navigate(item.href)}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span>{item.label}</span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Command.Item>
                );
              })}
            </Command.Group>

            <Command.Separator className="my-1.5 h-px bg-border" />

            <Command.Group
              heading="Events"
              className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {DEMO_EVENTS.map((evt) => (
                <Command.Item
                  key={evt.id}
                  value={`${evt.eventName} ${evt.eventCode} ${evt.clientName} ${evt.city}`}
                  onSelect={() => navigate(`/events/${evt.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CalendarRange className="h-4 w-4 shrink-0 text-primary" />
                    <div className="truncate">
                      <span className="font-medium">{evt.eventName}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{evt.clientName}</span>
                    </div>
                  </div>
                  <span className="ml-2 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                    {formatINR(evt.contractValue)}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Separator className="my-1.5 h-px bg-border" />

            <Command.Group
              heading="Companies & Vendors"
              className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {DEMO_COMPANIES.map((c) => (
                <Command.Item
                  key={c.id}
                  value={`${c.companyName} ${c.companyCode} ${c.city}`}
                  onSelect={() => navigate(`/companies/${c.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{c.companyName}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{c.city}</span>
                </Command.Item>
              ))}
              {DEMO_VENDORS.map((v) => (
                <Command.Item
                  key={v.id}
                  value={`${v.vendorName} ${v.vendorCode} ${v.categories.join(' ')}`}
                  onSelect={() => navigate(`/vendors/${v.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <div className="flex items-center gap-2.5">
                    <Store className="h-4 w-4 text-muted-foreground" />
                    <span>{v.vendorName}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{v.vendorCode}</span>
                </Command.Item>
              ))}
              {DEMO_POS.map((po) => (
                <Command.Item
                  key={po.id}
                  value={`${po.poNumber} ${po.vendorName} ${po.eventName}`}
                  onSelect={() => navigate(`/procurement/${po.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <div className="flex items-center gap-2.5">
                    <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {po.poNumber} · {po.vendorName}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {formatINR(po.grandTotal)}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Separator className="my-1.5 h-px bg-border" />

            <Command.Group
              heading="Preferences"
              className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              <Command.Item
                value="toggle theme dark light mode"
                onSelect={() => {
                  setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-500" />
                ) : (
                  <Moon className="h-4 w-4 text-muted-foreground" />
                )}
                <span>Switch to {resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
