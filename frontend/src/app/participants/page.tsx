'use client';

import React, { useState } from 'react';
import { QrCode, Upload, Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, Input, StatusBadge } from '@/components/ui/primitives';
import { useAuth } from '@/components/providers';
import { DEMO_PARTICIPANTS } from '@/lib/demoData';

export default function ParticipantsPage() {
  const { role } = useAuth();
  const [search, setSearch] = useState('');
  const [participants, setParticipants] = useState(DEMO_PARTICIPANTS);
  const [qrParticipant, setQrParticipant] = useState<(typeof DEMO_PARTICIPANTS)[0] | null>(null);

  if (role === 'VENDOR') {
    return (
      <AppShell>
        <Card className="p-8 text-center max-w-lg mx-auto mt-10">
          <ShieldAlert className="h-10 w-10 text-amber-600 mx-auto" />
          <h2 className="mt-3 text-base font-bold text-slate-900">Access Restricted — PII Protection</h2>
          <p className="mt-1 text-sm text-slate-500">
            Vendor accounts cannot access personal participant information. This restriction is enforced on both backend APIs and the UI.
          </p>
        </Card>
      </AppShell>
    );
  }

  const filtered = participants.filter(
    (p) =>
      p.fullName.toLowerCase().includes(search.toLowerCase()) ||
      p.homeCity.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  function toggleCheckIn(id: string) {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, attendanceStatus: p.attendanceStatus === 'CHECKED_IN' ? 'CHECKED_OUT' : 'CHECKED_IN' }
          : p
      )
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Participants & QR Check-in</h1>
            <p className="text-sm text-slate-500">Global deduplicated participant profiles across multiple events with Excel import/export and QR attendance.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Upload className="h-3.5 w-3.5" /> Import Excel</Button>
            <Button variant="outline" size="sm"><Download className="h-3.5 w-3.5" /> Export Excel</Button>
          </div>
        </div>

        <Input placeholder="Search by name, email, or origin city..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />

        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Participant</th>
                <th className="px-3 py-3">Origin City</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Events</th>
                <th className="px-3 py-3">Attendance</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{p.fullName}</p>
                    <p className="text-[11px] text-slate-500">{p.participantCode} · {p.email} · {p.phone}</p>
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-700">{p.homeCity}</td>
                  <td className="px-3 py-3"><StatusBadge value={p.category} /></td>
                  <td className="px-3 py-3 text-slate-600">{p.eventsAttended} event(s)</td>
                  <td className="px-3 py-3"><StatusBadge value={p.attendanceStatus} /></td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => setQrParticipant(p)}>
                      <QrCode className="h-3.5 w-3.5" /> QR Badge
                    </Button>
                    <Button size="sm" className="h-7 px-2.5 text-[11px]" onClick={() => toggleCheckIn(p.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> {p.attendanceStatus === 'CHECKED_IN' ? 'Check Out' : 'Check In'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {qrParticipant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setQrParticipant(null)}>
            <Card className="w-full max-w-xs p-6 text-center space-y-3" onClick={(e) => e.stopPropagation()}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">EventFlow Check-In Pass</p>
              <h3 className="text-base font-bold text-slate-900">{qrParticipant.fullName}</h3>
              <p className="text-xs text-slate-500">{qrParticipant.designation} · {qrParticipant.homeCity}</p>
              <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50">
                <QrCode className="h-24 w-24 text-slate-900" />
              </div>
              <p className="font-mono text-[11px] text-slate-500">{qrParticipant.participantCode} · EVT-26001</p>
              <Button variant="outline" size="sm" className="w-full" onClick={() => setQrParticipant(null)}>Close</Button>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
