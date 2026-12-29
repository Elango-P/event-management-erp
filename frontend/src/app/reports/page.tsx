'use client';

import React, { useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card } from '@/components/ui/primitives';
import { useParticipants } from '@/components/participants/ParticipantsProvider';
import {
  DEMO_ACCOMMODATION,
  DEMO_BUDGETS,
  DEMO_DELIVERIES,
  DEMO_EVENTS,
  DEMO_POS,
  DEMO_QUOTATIONS,
  DEMO_TRAVEL,
} from '@/lib/demoData';
import { formatINR } from '@/lib/utils';

export default function ReportsPage() {
  const { getEventParticipants } = useParticipants();
  const [selectedEventId, setSelectedEventId] = useState(DEMO_EVENTS[0].id);
  const ev = DEMO_EVENTS.find((e) => e.id === selectedEventId) ?? DEMO_EVENTS[0];
  const eventParticipants = getEventParticipants(ev.id);

  const travelCost = DEMO_TRAVEL.reduce((s, t) => s + t.cost, 0);
  const stayCost = DEMO_ACCOMMODATION.reduce((s, a) => s + a.bookingCost, 0);
  const spendPerParticipant =
    eventParticipants.length > 0 ? Math.round((travelCost + stayCost) / eventParticipants.length) : 0;
  const clientOutstanding = Math.max(0, ev.contractValue - ev.fundsReceived);
  const profitOrLoss = ev.fundsReceived - ev.actualExpenses;

  const qaList = [
    { q: '1. How much money was allocated to the event?', a: formatINR(ev.approvedBudget) },
    { q: '2. How much money was actually received?', a: formatINR(ev.fundsReceived) },
    {
      q: '3. How much was allocated to each category?',
      a: DEMO_BUDGETS.map((b) => `${b.label}: ${formatINR(b.approved)}`).join(' · '),
    },
    {
      q: '4. Which vendors were selected?',
      a: DEMO_QUOTATIONS.filter((q) => q.status === 'SELECTED').map((q) => q.vendorName).join(', '),
    },
    {
      q: '5. What items and services were purchased?',
      a: DEMO_POS.map((p) => `${p.poNumber} (${p.vendorName} — ${formatINR(p.grandTotal)})`).join(' · '),
    },
    {
      q: '6. Which purchase orders are approved?',
      a: DEMO_POS.filter((p) => p.status !== 'PENDING_APPROVAL').map((p) => `${p.poNumber} [${p.status}]`).join(', '),
    },
    {
      q: '7. Which items were delivered?',
      a: DEMO_DELIVERIES.filter((d) => d.status === 'VERIFIED').map((d) => `${d.deliveryCode} (${d.poNumber})`).join(', '),
    },
    {
      q: '8. Which items are pending?',
      a: DEMO_DELIVERIES.filter((d) => d.status !== 'VERIFIED').map((d) => `${d.deliveryCode} (${d.poNumber} — ${d.status})`).join(', '),
    },
    {
      q: '9. Who arranged the transportation?',
      a: 'Porter Commercial Logistics (Goods) · StageCraft Own Van (Goods) · Bangalore Executive Cabs (Passenger Airport Pickup)',
    },
    {
      q: '10. Who is participating in the event?',
      a:
        eventParticipants.length > 0
          ? `${eventParticipants.length} registered (${eventParticipants.map((p) => p.fullName).join(', ')})`
          : '0 registered',
    },
    {
      q: '11. Where is each participant travelling from?',
      a: DEMO_TRAVEL.map((t) => `${t.participantName}: ${t.origin}`).join(' · '),
    },
    {
      q: '12. What is their destination?',
      a: `${ev.city} (${ev.venueName})`,
    },
    {
      q: '13. What transportation and accommodation have been arranged?',
      a: `${DEMO_TRAVEL.length} long-distance tickets · 2 local pickup vehicles · ${DEMO_ACCOMMODATION.length} hotel rooms (The Lalit Ashok, Radisson Blu Atria)`,
    },
    {
      q: '14. How much was spent on each participant (avg travel + stay)?',
      a: `${formatINR(spendPerParticipant)} / participant`,
    },
    {
      q: '15. How much was paid to each vendor?',
      a: 'StageCraft Events: ₹30,864 · Royal Catering Co.: ₹0 (₹72,570 pending confirmation)',
    },
    {
      q: '16. How much money is outstanding?',
      a: `Client Receivable: ${formatINR(clientOutstanding)} · Vendor Payable: ${formatINR(ev.vendorOutstanding)}`,
    },
    {
      q: '17. What are the total event expenses?',
      a: formatINR(ev.actualExpenses),
    },
    {
      q: '18. What is the final profit or loss (cash basis to date)?',
      a: `${profitOrLoss >= 0 ? 'Net Surplus' : 'Net Deficit'}: ${formatINR(profitOrLoss)} (Est. Full Profit: ${formatINR(ev.contractValue - ev.approvedBudget)})`,
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Executive Event Report (18 Core Questions)</h1>
            <p className="text-sm text-slate-500">Every business, logistics, participant, and financial question answered from a single source of truth.</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800"
            >
              {DEMO_EVENTS.map((e) => (
                <option key={e.id} value={e.id}>{e.eventCode} — {e.eventName}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Download className="h-3.5 w-3.5" /> Export PDF
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {qaList.map((item) => (
            <Card key={item.q} className="p-4 flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">{item.q}</p>
                <p className="mt-1 text-sm font-medium text-slate-900 leading-snug">{item.a}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
