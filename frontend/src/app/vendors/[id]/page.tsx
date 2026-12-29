'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock, FileText, IndianRupee, Mail, MapPin, Package, Phone, Star, User } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, StatCard, StatusBadge } from '@/components/ui/primitives';
import {
  DEMO_DELIVERIES,
  DEMO_POS,
  DEMO_QUOTATIONS,
  DEMO_VENDORS,
  DEMO_VENDOR_INVOICES,
} from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

export default function VendorDetailPage() {
  const params = useParams();
  const vendor = DEMO_VENDORS.find((v) => v.id === params.id) ?? DEMO_VENDORS[0];

  const quotations = DEMO_QUOTATIONS.filter((q) => q.vendorName === vendor.vendorName);
  const pos = DEMO_POS.filter((po) => po.vendorName === vendor.vendorName);
  const invoices = DEMO_VENDOR_INVOICES.filter((vi) => vi.vendorName === vendor.vendorName);
  const deliveries = DEMO_DELIVERIES.filter((d) => d.vendorName === vendor.vendorName);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link href="/vendors" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Vendors
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-teal-700">{vendor.vendorCode}</span>
            <StatusBadge value={vendor.approvalStatus} />
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {vendor.rating}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{vendor.vendorName}</h1>
          <p className="text-sm text-slate-500">{vendor.businessName}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-slate-400" /> {vendor.contactPerson}</span>
            <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-400" /> {vendor.email}</span>
            <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {vendor.phone}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {vendor.city}</span>
            <span className="inline-flex items-center gap-1.5 font-mono"><FileText className="h-3.5 w-3.5 text-slate-400" /> GST: {vendor.gstNumber}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {vendor.categories.map((cat) => (
              <span key={cat} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {humanizeEnum(cat)}
              </span>
            ))}
            <span className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
              Terms: {vendor.paymentTerms}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Billed" value={formatINR(vendor.totalBilled)} icon={IndianRupee} tone="teal" />
          <StatCard label="Total Paid" value={formatINR(vendor.totalPaid)} icon={CheckCircle2} tone="emerald" />
          <StatCard
            label="Outstanding Balance"
            value={formatINR(vendor.outstandingBalance)}
            icon={Clock}
            tone={vendor.outstandingBalance > 0 ? 'amber' : 'emerald'}
          />
          <StatCard label="Purchase Orders" value={String(pos.length)} subtext={`${deliveries.length} deliveries`} icon={Package} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Purchase Orders */}
          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Purchase Orders</CardTitle>
            </CardHeader>
            {pos.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No purchase orders issued to this vendor.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">PO #</th>
                    <th className="px-3 py-2.5">Event</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pos.map((po) => (
                    <tr key={po.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5">
                        <Link href={`/procurement/${po.id}`} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
                          {po.poNumber} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        <p className="text-[11px] text-slate-400">Due {formatDate(po.deliveryDeadline)}</p>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{po.eventName}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{formatINR(po.grandTotal)}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={po.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          {/* Vendor Invoices */}
          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Vendor Invoices</CardTitle>
            </CardHeader>
            {invoices.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No vendor invoices recorded.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Invoice #</th>
                    <th className="px-3 py-2.5">PO #</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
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
                      <td className="px-3 py-2.5 text-slate-600">{inv.poNumber}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{formatINR(inv.totalAmount)}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Quotations */}
          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Quotations Submitted</CardTitle>
            </CardHeader>
            {quotations.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No quotations submitted by this vendor.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Quote #</th>
                    <th className="px-3 py-2.5">Description</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quotations.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5 font-semibold text-teal-700">{q.quotationNumber}</td>
                      <td className="px-3 py-2.5 text-slate-600">{q.itemDescription}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{formatINR(q.totalAmount)}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={q.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          {/* Deliveries */}
          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Deliveries</CardTitle>
            </CardHeader>
            {deliveries.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No deliveries logged for this vendor.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Delivery #</th>
                    <th className="px-3 py-2.5">Destination</th>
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
                        <p className="text-[11px] text-slate-400">{d.poNumber}</p>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{d.destination}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{d.receivedQty}/{d.orderedQty}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={d.status} /></td>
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
