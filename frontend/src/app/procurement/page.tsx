'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, CardContent, CardHeader, CardTitle, StatusBadge } from '@/components/ui/primitives';
import { DEMO_POS, DEMO_QUOTATIONS } from '@/lib/demoData';
import { formatDate, formatINR } from '@/lib/utils';

export default function ProcurementPage() {
  const [pos, setPos] = useState(DEMO_POS);
  const [quotes] = useState(DEMO_QUOTATIONS);

  const stageQuotes = quotes.filter((q) => q.reqCode === 'REQ-26001');

  function approvePO(id: string) {
    setPos((prev) =>
      prev.map((po) => (po.id === id ? { ...po, status: 'APPROVED', approvedBy: 'Karthik Reddy' } : po))
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Procurement, Quotations & POs</h1>
            <p className="text-sm text-slate-500">Side-by-side quotation comparison, vendor selection rationale, and PO approval workflows.</p>
          </div>
          {/* TODO: Enable after client approval
          <Button size="sm"><Plus className="h-4 w-4" /> New Purchase Order</Button>
          */}
        </div>

        {/* Side-by-side comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Side-by-Side Quotation Comparison — REQ-26001 (Main Stage Backdrop)</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {stageQuotes.map((q) => (
              <div
                key={q.id}
                className={`rounded-xl border p-4 ${
                  q.status === 'SELECTED'
                    ? 'border-teal-600 bg-teal-50/30 ring-1 ring-teal-600/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-teal-700">{q.quotationNumber}</p>
                    <h3 className="text-sm font-bold text-slate-900">{q.vendorName}</h3>
                  </div>
                  <StatusBadge value={q.status} />
                </div>
                <p className="mt-2 text-xs text-slate-600">{q.itemDescription}</p>
                <dl className="mt-3 space-y-1 text-xs border-t border-slate-100 pt-3">
                  <div className="flex justify-between"><dt className="text-slate-500">Base Price</dt><dd className="tabular-nums">{formatINR(q.unitPrice)}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">Discount</dt><dd className="tabular-nums text-emerald-700">-{formatINR(q.discount)}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">GST (18%)</dt><dd className="tabular-nums">{formatINR(q.taxAmount)}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">Transport</dt><dd className="tabular-nums">{formatINR(q.transportCharge)}</dd></div>
                  <div className="flex justify-between border-t pt-1.5 font-bold text-slate-900"><dt>Landed Total</dt><dd className="tabular-nums">{formatINR(q.totalAmount)}</dd></div>
                </dl>
                {q.selectionReason && (
                  <p className="mt-3 rounded-lg bg-white/80 p-2 text-[11px] text-slate-600 border border-slate-100">
                    <strong>Decision Reason:</strong> {q.selectionReason}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Purchase Orders Table */}
        <Card className="overflow-x-auto">
          <CardHeader>
            <CardTitle>Purchase Orders</CardTitle>
          </CardHeader>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
              <tr>
                <th className="px-5 py-2.5">PO Number</th>
                <th className="px-3 py-2.5">Vendor</th>
                <th className="px-3 py-2.5">Event</th>
                <th className="px-3 py-2.5">Delivery Deadline</th>
                <th className="px-3 py-2.5 text-right">Grand Total</th>
                <th className="px-3 py-2.5 text-right">Status</th>
                <th className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pos.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-semibold text-teal-700">
                    <Link href={`/procurement/${po.id}`} className="hover:underline">
                      {po.poNumber}
                    </Link>{' '}
                    <span className="text-[10px] text-slate-400">v{po.revisionNumber}</span>
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-900">{po.vendorName}</td>
                  <td className="px-3 py-3 text-slate-600">{po.eventName}</td>
                  <td className="px-3 py-3 text-slate-600">{formatDate(po.deliveryDeadline)}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatINR(po.grandTotal)}</td>
                  <td className="px-3 py-3 text-right"><StatusBadge value={po.status} /></td>
                  <td className="px-5 py-3 text-right">
                    {po.status === 'PENDING_APPROVAL' ? (
                      <Button size="sm" className="h-7 px-2.5 text-[11px]" onClick={() => approvePO(po.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </Button>
                    ) : (
                      <span className="text-[11px] text-slate-400">{po.approvedBy ? `By ${po.approvedBy}` : '—'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </AppShell>
  );
}
