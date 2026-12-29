'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Calendar, MapPin, Users, ArrowUpRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, Input, StatusBadge } from '@/components/ui/primitives';
import { DEMO_EVENTS, EVENT_LIFECYCLE } from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

export default function EventsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = DEMO_EVENTS.filter((e) => {
    const matchesSearch =
      e.eventName.toLowerCase().includes(search.toLowerCase()) ||
      e.clientName.toLowerCase().includes(search.toLowerCase()) ||
      e.city.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Events</h1>
            <p className="text-sm text-slate-500">
              Full event lifecycle from Draft through Execution, Financial Settlement, and Closure.
            </p>
          </div>
          {/* TODO: Enable after client approval
          <Button size="sm">
            <Plus className="h-4 w-4" /> Create Event
          </Button>
          */}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            placeholder="Search events, clients, or cities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            {EVENT_LIFECYCLE.map((s) => (
              <option key={s} value={s}>{humanizeEnum(s)}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((ev) => {
            const utilization = Math.round((ev.actualExpenses / ev.approvedBudget) * 100);
            return (
              <Card key={ev.id} className="p-5 hover:border-teal-300 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-teal-700">{ev.eventCode}</span>
                      <StatusBadge value={ev.category} />
                      <StatusBadge value={ev.priority} />
                    </div>
                    <Link
                      href={`/events/${ev.id}`}
                      className="mt-1.5 flex items-center gap-1.5 text-base font-bold text-slate-900 hover:text-teal-700"
                    >
                      {ev.eventName}
                      <ArrowUpRight className="h-4 w-4 text-slate-400" />
                    </Link>
                    <p className="text-xs text-slate-500">{ev.clientName}</p>
                  </div>
                  <StatusBadge value={ev.status} />
                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDate(ev.eventDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {ev.venueName}, {ev.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {ev.expectedParticipants} expected
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500">Approved Budget</p>
                    <p className="font-semibold text-slate-900 tabular-nums">{formatINR(ev.approvedBudget)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Funds Received</p>
                    <p className="font-semibold text-emerald-700 tabular-nums">{formatINR(ev.fundsReceived)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Actual Expenses</p>
                    <p className="font-semibold text-slate-900 tabular-nums">{formatINR(ev.actualExpenses)}</p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Budget Utilization</span>
                    <span className="font-medium text-slate-700">{utilization}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-700"
                      style={{ width: `${Math.min(100, utilization)}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
