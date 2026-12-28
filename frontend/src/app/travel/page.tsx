'use client';

import React from 'react';
import { Plane, Car, Hotel, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, StatCard, StatusBadge } from '@/components/ui/primitives';
import { DEMO_ACCOMMODATION, DEMO_LOCAL_TRANSPORT, DEMO_TRAVEL } from '@/lib/demoData';
import { formatINR } from '@/lib/utils';

export default function TravelPage() {
  const travelCost = DEMO_TRAVEL.reduce((s, t) => s + t.cost, 0);
  const localCost = DEMO_LOCAL_TRANSPORT.reduce((s, t) => s + t.cost, 0);
  const stayCost = DEMO_ACCOMMODATION.reduce((s, a) => s + a.bookingCost, 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Travel, Local Transport & Accommodation</h1>
          <p className="text-sm text-slate-500">
            Track origin-to-destination journeys, prevent overlapping vehicle schedules, and manage shared hotel room blocks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Long-Distance Travel" value={formatINR(travelCost)} subtext={`${DEMO_TRAVEL.length} participant itineraries`} icon={Plane} tone="teal" />
          <StatCard label="Local Transport Fleet" value={formatINR(localCost)} subtext={`${DEMO_LOCAL_TRANSPORT.length} assigned pickups`} icon={Car} tone="default" />
          <StatCard label="Hotel Accommodation" value={formatINR(stayCost)} subtext={`${DEMO_ACCOMMODATION.length} room blocks`} icon={Hotel} tone="amber" />
        </div>

        {/* Origin → Destination Table */}
        <Card className="overflow-x-auto">
          <CardHeader><CardTitle>Long-Distance Travel Matrix — ABC Annual Day (Destination: Bengaluru)</CardTitle></CardHeader>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
              <tr>
                <th className="px-5 py-2.5">Participant</th>
                <th className="px-3 py-2.5">Origin → Destination</th>
                <th className="px-3 py-2.5">Mode & Carrier</th>
                <th className="px-3 py-2.5">PNR / Seat</th>
                <th className="px-3 py-2.5">Departure</th>
                <th className="px-3 py-2.5 text-right">Cost</th>
                <th className="px-5 py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_TRAVEL.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3 font-semibold text-slate-900">{t.participantName}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1 font-medium text-teal-800">
                      {t.origin} <ArrowRight className="h-3 w-3" /> {t.destination}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{t.mode} · {t.provider}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">{t.bookingRef} / {t.seat}</td>
                  <td className="px-3 py-3 text-slate-600">{t.departureDate} · {t.departureTime}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatINR(t.cost)}</td>
                  <td className="px-5 py-3 text-right"><StatusBadge value={t.bookingStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Local Transportation Assignments (Overlap-Checked)</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs">
              {DEMO_LOCAL_TRANSPORT.map((lt) => (
                <div key={lt.id} className="rounded-lg border border-slate-200 p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between">
                    <p className="font-semibold text-slate-900">{lt.groupLabel}</p>
                    <StatusBadge value={lt.status} />
                  </div>
                  <p className="text-slate-600">{lt.pickupLocation} → {lt.dropLocation} ({lt.pickupTime})</p>
                  <p className="text-slate-500">{lt.vehicleType} ({lt.vehicleReg}) · Driver: {lt.driverName} ({lt.driverContact})</p>
                  <p className="text-teal-800 font-medium">Passengers: {lt.passengers.join(', ')}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Hotel Room Allocations (Shared Rooms Supported)</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs">
              {DEMO_ACCOMMODATION.map((a) => (
                <div key={a.id} className="rounded-lg border border-slate-200 p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between">
                    <p className="font-semibold text-slate-900">{a.hotelName} — Room {a.roomNumber}</p>
                    <StatusBadge value={a.paymentStatus} />
                  </div>
                  <p className="text-slate-600">{a.roomType} · Ref: {a.bookingRef}</p>
                  <p className="text-slate-500">{a.checkInDate} → {a.checkOutDate} · Cost: <strong className="text-slate-900 tabular-nums">{formatINR(a.bookingCost)}</strong></p>
                  <p className="text-teal-800 font-medium">Guests ({a.guests.length}/{a.maxGuests}): {a.guests.join(', ')}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
