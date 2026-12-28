'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, StatusBadge } from '@/components/ui/primitives';
import { DEMO_USERS } from '@/lib/demoData';
import { ROLE_LABELS } from '@/lib/utils';

const AUDIT_LOGS = [
  { id: 1, action: 'DELIVERY_STATUS_UPDATED', entity: 'DEL-26001', actor: 'Manoj Gowda', role: 'OPERATIONS_STAFF', detail: 'Verified stage truss frame at The Lalit Ashok', time: '26 Dec 2026, 15:00' },
  { id: 2, action: 'VENDOR_PAYMENT_CONFIRMED', entity: 'VPAY-26001', actor: 'Deepa Venkatesh', role: 'ACCOUNTANT', detail: 'Confirmed ₹30,864 advance payment to StageCraft Events', time: '22 Dec 2026, 17:00' },
  { id: 3, action: 'PO_APPROVED', entity: 'PO-26002', actor: 'Karthik Reddy', role: 'ADMIN', detail: 'Approved PO-26002 (₹1,45,140) for Royal Catering Co.', time: '22 Dec 2026, 10:00' },
  { id: 4, action: 'QUOTATION_SELECTED', entity: 'QT-26001', actor: 'Rohan Kulkarni', role: 'PROCUREMENT_MANAGER', detail: 'Selected StageCraft Events over Aura Event Decor', time: '20 Dec 2026, 11:30' },
  { id: 5, action: 'CLIENT_RECEIPT_CONFIRMED', entity: 'RCPT-26001', actor: 'Deepa Venkatesh', role: 'ACCOUNTANT', detail: 'Confirmed ₹3,12,500 advance from ABC Technologies', time: '16 Dec 2026, 12:00' },
];

export default function AdminPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Users, RBAC Roles & Audit Logs</h1>
          <p className="text-sm text-slate-500">All 8 enterprise roles enforced via backend middleware, plus immutable audit trail.</p>
        </div>

        <Card className="overflow-x-auto">
          <CardHeader><CardTitle>System Users (Demo Credentials Password: Password@123)</CardTitle></CardHeader>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
              <tr>
                <th className="px-5 py-2.5">Name</th><th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">Designation</th><th className="px-3 py-2.5">Role</th>
                <th className="px-5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.values(DEMO_USERS).map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">{u.email}</td>
                  <td className="px-3 py-3 text-slate-600">{u.designation}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
                      <ShieldCheck className="h-3 w-3" /> {ROLE_LABELS[u.role]}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right"><StatusBadge value="CONFIRMED" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card>
          <CardHeader><CardTitle>Recent Audit Trail</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            {AUDIT_LOGS.map((log) => (
              <div key={log.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-teal-700">{log.action}</span>
                  <span className="ml-2 text-slate-400">({log.entity})</span>
                  <p className="text-slate-700 mt-0.5">{log.detail}</p>
                </div>
                <div className="text-right text-[11px] text-slate-500 mt-1 sm:mt-0">
                  <p className="font-medium text-slate-700">{log.actor}</p>
                  <p>{log.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
