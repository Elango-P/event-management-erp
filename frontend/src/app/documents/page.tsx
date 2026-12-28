'use client';

import React, { useState } from 'react';
import { Upload, FileText, Download } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, StatusBadge } from '@/components/ui/primitives';
import { DEMO_DOCUMENTS } from '@/lib/demoData';
import { formatDate, humanizeEnum } from '@/lib/utils';

const CATEGORIES = [
  'ALL',
  'CLIENT_AGREEMENT',
  'EVENT_PROPOSAL',
  'QUOTATION',
  'PURCHASE_ORDER',
  'VENDOR_INVOICE',
  'CLIENT_INVOICE',
  'PAYMENT_RECEIPT',
  'TRAVEL_TICKET',
  'HOTEL_CONFIRMATION',
  'DELIVERY_RECEIPT',
  'PARTICIPANT_DOCUMENT',
  'EVENT_PHOTOGRAPH',
];

export default function DocumentsPage() {
  const [cat, setCat] = useState('ALL');
  const filtered = cat === 'ALL' ? DEMO_DOCUMENTS : DEMO_DOCUMENTS.filter((d) => d.category === cat);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Document Vault</h1>
            <p className="text-sm text-slate-500">AWS S3–ready repository for agreements, invoices, receipts, tickets, hotel vouchers, and event photos.</p>
          </div>
          <Button size="sm"><Upload className="h-4 w-4" /> Upload Document</Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                cat === c ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {c === 'ALL' ? 'All Categories' : humanizeEnum(c)}
            </button>
          ))}
        </div>

        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3">Document</th><th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Event</th><th className="px-3 py-3">Uploaded By</th>
                <th className="px-3 py-3">Date</th><th className="px-3 py-3 text-right">Size</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-teal-700 shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-900">{d.title}</p>
                        <p className="text-[11px] text-slate-400">{d.docCode} · {d.fileName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3"><StatusBadge value={d.category} /></td>
                  <td className="px-3 py-3 text-slate-600">{d.eventName}</td>
                  <td className="px-3 py-3 text-slate-600">{d.uploadedBy}</td>
                  <td className="px-3 py-3 text-slate-500">{formatDate(d.createdAt)}</td>
                  <td className="px-3 py-3 text-right text-slate-500">{d.fileSize}</td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]">
                      <Download className="h-3.5 w-3.5" /> Download
                    </Button>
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
