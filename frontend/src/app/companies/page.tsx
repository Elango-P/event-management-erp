'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Mail, Phone, MapPin, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { useCompanies } from '@/components/companies/CompaniesProvider';
import { formatINR } from '@/lib/utils';

export default function CompaniesPage() {
  const { companies } = useCompanies();
  const [search, setSearch] = useState('');
  const filtered = companies.filter(
    (c) =>
      c.companyName.toLowerCase().includes(search.toLowerCase()) ||
      c.contactPerson.toLowerCase().includes(search.toLowerCase()) ||
      c.gstNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Companies & Clients</h1>
            <p className="text-sm text-slate-500">
              Client accounts, GST details, contact history, and multi-event portfolios.
            </p>
          </div>
          {/* TODO: Enable after client approval
          <Button size="sm">
            <Plus className="h-4 w-4" /> Add Company
          </Button>
          */}
        </div>

        <div className="max-w-sm">
          <Input
            placeholder="Search by name, contact, or GST..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <Link key={c.id} href={`/companies/${c.id}`} className="block">
              <Card className="h-full hover:border-teal-300 hover:shadow-sm transition-all">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-teal-700">{c.companyCode}</p>
                    <CardTitle className="mt-0.5 text-base">{c.companyName}</CardTitle>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {c.eventsCount} events
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{c.contactPerson} · {c.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{c.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{c.city}, {c.state}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-mono text-[11px]">GST: {c.gstNumber}</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-[10px] uppercase text-slate-400">Contract Value</p>
                    <p className="font-semibold text-slate-900 tabular-nums">{formatINR(c.totalContract)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase text-slate-400">Outstanding</p>
                    <p className={`font-semibold tabular-nums ${c.outstanding > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {formatINR(c.outstanding)}
                    </p>
                  </div>
                </div>
              </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
