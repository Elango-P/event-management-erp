'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Calendar, IndianRupee, MapPin, Package, Receipt, ShieldCheck, Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, StatCard, StatusBadge } from '@/components/ui/primitives';
import {
  DEMO_DELIVERIES,
  DEMO_EVENTS,
  DEMO_POS,
  DEMO_VENDORS,
  DEMO_VENDOR_INVOICES,
} from '@/lib/demoData';
import { formatDate, formatINR } from '@/lib/utils';

export default function PurchaseOrderDetailPage() {
  const params = useParams();
  const po = DEMO_POS.find((p) => p.id === params.id) ?? DEMO_POS[0];

  const event = DEMO_EVENTS.find((e) => e.eventName === po.eventName);
  const vendor = DEMO_VENDORS.find((v) => v.vendorName === po.vendorName);
  const deliveries = DEMO_DELIVERIES.filter((d) => d.poNumber === po.poNumber);
  const invoices = DEMO_VENDOR_INVOICES.filter((vi) => vi.poNumber === po.poNumber);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link href="/procurement" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Procurement
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-teal-700">{po.poNumber}</span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              Revision v{po.revisionNumber}
            </span>
            <StatusBadge value={po.status} />
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Purchase Order — {po.vendorName}
          </h1>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
            <span>
              Event:{' '}
              {event ? (
                <Link href={`/events/${event.id}`} className="font-medium text-teal-700 hover:underline">
                  {po.eventName}
                </Link>
              ) : (
                po.eventName
              )}
            </span>
            {vendor && (
              <span>
                Vendor:{' '}
                <Link href={`/vendors/${vendor.id}`} className="font-medium text-teal-700 hover:underline">
                  {vendor.vendorName}
                </Link>
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" /> Deadline: {formatDate(po.deliveryDeadline)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" /> {po.deliveryLocation}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Approved By: {po.approvedBy ?? 'Pending'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Subtotal" value={formatINR(po.subtotal)} icon={Package} />
          <StatCard label="Tax (GST)" value={formatINR(po.taxAmount)} icon={Receipt} />
          <StatCard label="Delivery Charges" value={formatINR(po.deliveryCharges)} icon={Truck} />
          <StatCard label="Grand Total" value={formatINR(po.grandTotal)} icon={IndianRupee} tone="emerald" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Linked Deliveries</CardTitle>
            </CardHeader>
            {deliveries.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No deliveries scheduled for this PO yet.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Delivery #</th>
                    <th className="px-3 py-2.5">Transport</th>
                    <th className="px-3 py-2.5 text-right">Qty</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deliveries.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5">
                        <Link href={`/deliveries/${d.id}`} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
                          {d.deliveryCode} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{d.transportProvider}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{d.receivedQty}/{d.orderedQty}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={d.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Vendor Invoices</CardTitle>
            </CardHeader>
            {invoices.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No vendor invoices linked to this PO yet.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Invoice #</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                    <th className="px-3 py-2.5 text-right">Paid</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-slate-900">{inv.invoiceNumber}</p>
                        <p className="text-[11px] text-slate-400">Due {formatDate(inv.dueDate)}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{formatINR(inv.totalAmount)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-emerald-700">{formatINR(inv.amountPaid)}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
