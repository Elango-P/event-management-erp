'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Star } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, Input, StatusBadge } from '@/components/ui/primitives';
import { DEMO_VENDORS } from '@/lib/demoData';
import { formatINR, humanizeEnum } from '@/lib/utils';

export default function VendorsPage() {
  const [search, setSearch] = useState('');
  const filtered = DEMO_VENDORS.filter(
    (v) =>
      v.vendorName.toLowerCase().includes(search.toLowerCase()) ||
      v.businessName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Vendor Management</h1>
            <p className="text-sm text-slate-500">Vendor directory, approval workflow, GST details, ratings, and outstanding balances.</p>
          </div>
          {/* TODO: Enable after client approval
          <Button size="sm"><Plus className="h-4 w-4" /> Register Vendor</Button>
          */}
        </div>

        <Input placeholder="Search vendors..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />

        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-3 py-3">Categories</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Payment Terms</th>
                <th className="px-3 py-3 text-center">Rating</th>
                <th className="px-3 py-3 text-right">Billed</th>
                <th className="px-3 py-3 text-right">Paid</th>
                <th className="px-3 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <Link href={`/vendors/${v.id}`} className="font-semibold text-teal-700 hover:underline">
                      {v.vendorName}
                    </Link>
                    <p className="text-[11px] text-slate-500">{v.vendorCode} · {v.gstNumber}</p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {v.categories.map((cat) => (
                        <span key={cat} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {humanizeEnum(cat)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{v.contactPerson}<br /><span className="text-[11px] text-slate-400">{v.phone}</span></td>
                  <td className="px-3 py-3 text-slate-600">{v.paymentTerms}</td>
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex items-center gap-0.5 font-medium text-amber-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {v.rating}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatINR(v.totalBilled)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-emerald-700">{formatINR(v.totalPaid)}</td>
                  <td className="px-3 py-3 text-right tabular-nums font-semibold text-rose-700">{formatINR(v.outstandingBalance)}</td>
                  <td className="px-4 py-3 text-right"><StatusBadge value={v.approvalStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </AppShell>
  );
}
