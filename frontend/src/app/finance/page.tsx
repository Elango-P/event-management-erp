'use client';

import React, { useState } from 'react';
import { CheckCircle2, FileDown } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, CardHeader, CardTitle, StatusBadge } from '@/components/ui/primitives';
import {
  DEMO_CLIENT_INVOICES,
  DEMO_EXPENSES,
  DEMO_PAYMENTS,
  DEMO_VENDOR_INVOICES,
} from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

export default function FinancePage() {
  const [expenses, setExpenses] = useState(DEMO_EXPENSES);
  const [payments, setPayments] = useState(DEMO_PAYMENTS);
  const [tab, setTab] = useState<'expenses' | 'invoices' | 'payments'>('expenses');

  function approveExpense(id: string) {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, approvalStatus: 'APPROVED' } : e)));
  }

  function confirmPayment(id: string) {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'CONFIRMED' } : p)));
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Finance, Invoices & Payments</h1>
          <p className="text-sm text-slate-500">
            Deduplicated expense recognition, two-way client/vendor invoicing, and authorized payment confirmations.
          </p>
        </div>

        <div className="flex gap-1 border-b border-slate-200">
          {(['expenses', 'invoices', 'payments'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`border-b-2 px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                tab === t ? 'border-teal-700 text-teal-800' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'expenses' && (
          <Card className="overflow-x-auto">
            <CardHeader><CardTitle>Recognized & Pending Expenses (PO-Invoice Deduplicated)</CardTitle></CardHeader>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Code</th><th className="px-3 py-2.5">Description</th>
                  <th className="px-3 py-2.5">Category</th><th className="px-3 py-2.5">Invoice Ref</th>
                  <th className="px-3 py-2.5 text-right">Total (incl. Tax)</th>
                  <th className="px-3 py-2.5 text-right">Status</th><th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="px-5 py-3 font-semibold text-teal-700">{e.expenseCode}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{e.description}</td>
                    <td className="px-3 py-3 text-slate-600">{humanizeEnum(e.category)}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-500">{e.invoiceRef}</td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatINR(e.totalAmount)}</td>
                    <td className="px-3 py-3 text-right"><StatusBadge value={e.approvalStatus} /></td>
                    <td className="px-5 py-3 text-right">
                      {e.approvalStatus === 'PENDING' ? (
                        <Button size="sm" className="h-7 px-2 text-[11px]" onClick={() => approveExpense(e.id)}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Approved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {tab === 'invoices' && (
          <div className="space-y-4">
            <Card className="overflow-x-auto">
              <CardHeader><CardTitle>Client Invoices (Receivables)</CardTitle></CardHeader>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5">Invoice #</th><th className="px-3 py-2.5">Client & Event</th>
                    <th className="px-3 py-2.5">Type</th><th className="px-3 py-2.5 text-right">Grand Total</th>
                    <th className="px-3 py-2.5 text-right">Paid</th><th className="px-3 py-2.5 text-right">Outstanding</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEMO_CLIENT_INVOICES.map((ci) => (
                    <tr key={ci.id}>
                      <td className="px-5 py-3 font-semibold text-teal-700">{ci.invoiceNumber}</td>
                      <td className="px-3 py-3"><p className="font-medium text-slate-900">{ci.clientName}</p><p className="text-[11px] text-slate-500">{ci.eventName}</p></td>
                      <td className="px-3 py-3"><StatusBadge value={ci.invoiceType} /></td>
                      <td className="px-3 py-3 text-right tabular-nums font-semibold">{formatINR(ci.grandTotal)}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-emerald-700">{formatINR(ci.amountPaid)}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-amber-700">{formatINR(ci.outstandingAmount)}</td>
                      <td className="px-5 py-3 text-right"><StatusBadge value={ci.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            <Card className="overflow-x-auto">
              <CardHeader><CardTitle>Vendor Invoices (Payables)</CardTitle></CardHeader>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5">Invoice #</th><th className="px-3 py-2.5">Vendor & PO</th>
                    <th className="px-3 py-2.5 text-right">Total</th><th className="px-3 py-2.5 text-right">Paid</th>
                    <th className="px-3 py-2.5 text-right">Outstanding</th><th className="px-3 py-2.5 text-right">Verification</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEMO_VENDOR_INVOICES.map((vi) => (
                    <tr key={vi.id}>
                      <td className="px-5 py-3 font-semibold text-slate-900">{vi.invoiceNumber}</td>
                      <td className="px-3 py-3"><p className="font-medium">{vi.vendorName}</p><p className="text-[11px] text-slate-500">{vi.poNumber} · {vi.eventName}</p></td>
                      <td className="px-3 py-3 text-right tabular-nums font-semibold">{formatINR(vi.totalAmount)}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-emerald-700">{formatINR(vi.amountPaid)}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-rose-700">{formatINR(vi.outstandingAmount)}</td>
                      <td className="px-3 py-3 text-right"><StatusBadge value={vi.verificationStatus} /></td>
                      <td className="px-5 py-3 text-right"><StatusBadge value={vi.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {tab === 'payments' && (
          <Card className="overflow-x-auto">
            <CardHeader><CardTitle>Client Receipts & Vendor Payments (Authorized Confirmation Required)</CardTitle></CardHeader>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Ref</th><th className="px-3 py-2.5">Direction</th>
                  <th className="px-3 py-2.5">Party</th><th className="px-3 py-2.5">Method / Txn Ref</th>
                  <th className="px-3 py-2.5">Date</th><th className="px-3 py-2.5 text-right">Amount</th>
                  <th className="px-3 py-2.5 text-right">Status</th><th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-semibold text-teal-700">{p.ref}</td>
                    <td className="px-3 py-3 font-medium">{p.direction}</td>
                    <td className="px-3 py-3">{p.party}</td>
                    <td className="px-3 py-3 text-slate-600">{p.method} · <span className="font-mono text-[10px]">{p.txnRef}</span></td>
                    <td className="px-3 py-3 text-slate-500">{formatDate(p.date)}</td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatINR(p.amount)}</td>
                    <td className="px-3 py-3 text-right"><StatusBadge value={p.status} /></td>
                    <td className="px-5 py-3 text-right">
                      {p.status === 'PENDING' ? (
                        <Button size="sm" className="h-7 px-2 text-[11px]" onClick={() => confirmPayment(p.id)}>
                          Confirm
                        </Button>
                      ) : (
                        <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]">
                          <FileDown className="h-3.5 w-3.5" /> Receipt
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
