'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Hotel,
  Mail,
  MapPin,
  Phone,
  Plane,
  QrCode,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, CardContent, CardHeader, CardTitle, StatusBadge } from '@/components/ui/primitives';
import { useParticipants } from '@/components/participants/ParticipantsProvider';
import {
  DEMO_ACCOMMODATION,
  DEMO_EVENTS,
  DEMO_LOCAL_TRANSPORT,
  DEMO_TRAVEL,
} from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

export default function ParticipantDetailPage() {
  const params = useParams();
  const { participants, toggleCheckIn } = useParticipants();
  const participant = participants.find((p) => p.id === params.id) ?? participants[0];

  if (!participant) {
    return (
      <AppShell>
        <div className="space-y-4">
          <Link href="/participants" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Participants
          </Link>
          <Card className="p-6 text-sm text-slate-600">Participant not found.</Card>
        </div>
      </AppShell>
    );
  }

  const events = DEMO_EVENTS.filter((e) => participant.eventIds.includes(e.id));
  const travelBookings = DEMO_TRAVEL.filter((t) => t.participantName === participant.fullName);
  const localTransfers = DEMO_LOCAL_TRANSPORT.filter((lt) => lt.passengers.includes(participant.fullName));
  const accommodations = DEMO_ACCOMMODATION.filter((a) => a.guests.includes(participant.fullName));

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href="/participants" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Participants
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-teal-700">{participant.participantCode}</span>
              <StatusBadge value={participant.category} />
              <StatusBadge value={participant.registrationStatus} />
              <StatusBadge value={participant.attendanceStatus} />
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{participant.fullName}</h1>
            <p className="text-sm text-slate-500">
              {participant.designation || 'Participant'} · {participant.organization || '—'}
              {participant.employeeId && participant.employeeId !== '—' ? ` (ID: ${participant.employeeId})` : ''}
            </p>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-400" /> {participant.email}</span>
              <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {participant.phone}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {participant.homeCity || '—'}</span>
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-slate-400" /> {participant.eventsAttended} event(s)</span>
            </div>
          </div>

          <Button size="sm" onClick={() => toggleCheckIn(participant.id)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            {participant.attendanceStatus === 'CHECKED_IN' ? 'Check Out' : 'Check In'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* QR Check-in Pass */}
          <Card className="p-5 text-center space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">EventFlow Check-In Pass</p>
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50">
              <QrCode className="h-20 w-20 text-slate-900" />
            </div>
            <p className="font-mono text-xs text-slate-600">{participant.participantCode}</p>
          </Card>

          {/* Registered Events */}
          <Card className="lg:col-span-2 overflow-x-auto">
            <CardHeader>
              <CardTitle>Registered Events</CardTitle>
            </CardHeader>
            {events.length === 0 ? (
              <CardContent className="text-xs text-slate-500">Not registered for any events yet.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Event</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Venue</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5">
                        <Link href={`/events/${e.id}`} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
                          {e.eventName} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        <p className="text-[11px] text-slate-400">{e.eventCode}</p>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{formatDate(e.eventDate)}</td>
                      <td className="px-3 py-2.5 text-slate-600">{e.venueName}, {e.city}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={e.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        {/* Travel & Accommodation */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Plane className="h-4 w-4 text-teal-700" /> Travel & Local Transfers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {travelBookings.length === 0 && localTransfers.length === 0 ? (
                <p className="text-slate-500">No travel or local transfer bookings assigned.</p>
              ) : (
                <>
                  {travelBookings.map((t) => (
                    <div key={t.id} className="rounded-lg border border-slate-200 p-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{t.origin} → {t.destination} ({humanizeEnum(t.mode)})</p>
                        <p className="text-slate-500">{t.provider} · Ref {t.bookingRef} · Seat {t.seat}</p>
                        <p className="text-[11px] text-slate-400">{formatDate(t.departureDate)} at {t.departureTime}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <StatusBadge value={t.bookingStatus} />
                        <p className="font-semibold tabular-nums text-slate-900">{formatINR(t.cost)}</p>
                      </div>
                    </div>
                  ))}
                  {localTransfers.map((lt) => (
                    <div key={lt.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{lt.groupLabel}</p>
                        <p className="text-slate-500">{lt.pickupLocation} → {lt.dropLocation}</p>
                        <p className="text-[11px] text-slate-400">{lt.vehicleType} ({lt.vehicleReg}) · {lt.pickupTime}</p>
                      </div>
                      <StatusBadge value={lt.status} />
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Hotel className="h-4 w-4 text-teal-700" /> Accommodation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {accommodations.length === 0 ? (
                <p className="text-slate-500">No hotel room assigned.</p>
              ) : (
                accommodations.map((a) => (
                  <div key={a.id} className="rounded-lg border border-slate-200 p-3 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{a.hotelName} — Room {a.roomNumber}</p>
                      <p className="text-slate-500">{a.roomType} · Ref {a.bookingRef}</p>
                      <p className="text-[11px] text-slate-400">
                        {formatDate(a.checkInDate)} to {formatDate(a.checkOutDate)}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <StatusBadge value={a.paymentStatus} />
                      <p className="font-semibold tabular-nums text-slate-900">{formatINR(a.bookingCost)}</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
