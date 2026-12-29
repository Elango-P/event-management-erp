'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Calendar, MapPin, Users, CheckCircle2, Download, UserPlus, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/components/providers';
import { Button, Card, CardContent, CardHeader, CardTitle, StatusBadge } from '@/components/ui/primitives';
import {
  CAN_MANAGE_PARTICIPANTS_ROLES,
  useParticipants,
} from '@/components/participants/ParticipantsProvider';
import { AddParticipantModal } from '@/components/participants/AddParticipantModal';
import {
  DEMO_EVENTS,
  EVENT_LIFECYCLE,
  DEMO_BUDGETS,
  DEMO_REQUIREMENTS,
  DEMO_VENDORS,
  DEMO_QUOTATIONS,
  DEMO_POS,
  DEMO_DELIVERIES,
  DEMO_TRAVEL,
  DEMO_ACCOMMODATION,
  DEMO_TASKS,
  DEMO_EXPENSES,
  DEMO_CLIENT_INVOICES,
  DEMO_VENDOR_INVOICES,
  DEMO_PAYMENTS,
  DEMO_DOCUMENTS,
} from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

const TABS = [
  'Overview',
  'Requirements',
  'Budget',
  'Vendors',
  'Quotations',
  'Purchase Orders',
  'Deliveries',
  'Participants',
  'Travel',
  'Accommodation',
  'Tasks',
  'Expenses',
  'Invoices',
  'Payments',
  'Documents',
  'Reports',
  'Activity History',
] as const;

export default function EventWorkspacePage() {
  const params = useParams();
  const { role } = useAuth();
  const { getEventParticipants, toggleCheckIn } = useParticipants();
  const event = DEMO_EVENTS.find((e) => e.id === params.id) ?? DEMO_EVENTS[0];
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Overview');
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [participantNotice, setParticipantNotice] = useState<string | null>(null);

  const eventParticipants = getEventParticipants(event.id);
  const canManageParticipants = CAN_MANAGE_PARTICIPANTS_ROLES.includes(role);
  const lifecycleIdx = EVENT_LIFECYCLE.indexOf(event.status);

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Top Breadcrumb & Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href="/events" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Events
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-teal-700">{event.eventCode}</span>
              <StatusBadge value={event.status} />
              <StatusBadge value={event.priority} />
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{event.eventName}</h1>
            <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
              <span>{event.clientName}</span>
              <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(event.eventDate)}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {event.venueName}, {event.city}</span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {role === 'VENDOR'
                  ? `${event.expectedParticipants} expected`
                  : `${eventParticipants.length} registered / ${event.expectedParticipants} expected`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/reports">
              <Button variant="outline" size="sm">
                <Download className="h-3.5 w-3.5" /> 18-Q Report
              </Button>
            </Link>
          </div>
        </div>

        {/* Lifecycle Pipeline Strip */}
        <Card className="p-3 overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {EVENT_LIFECYCLE.map((step, i) => {
              const done = i < lifecycleIdx;
              const current = i === lifecycleIdx;
              return (
                <div key={step} className="flex items-center gap-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                      current
                        ? 'bg-teal-700 text-white'
                        : done
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-50 text-slate-400'
                    }`}
                  >
                    {done && <CheckCircle2 className="h-3 w-3" />}
                    {humanizeEnum(step)}
                  </span>
                  {i < EVENT_LIFECYCLE.length - 1 && <span className="text-slate-300">→</span>}
                </div>
              );
            })}
          </div>
        </Card>

        {/* 17-Tab Bar */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 pb-px">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === tab
                  ? 'border-teal-700 text-teal-800'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        {activeTab === 'Overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Card className="p-4">
                <p className="text-xs text-slate-500">Contract Value</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{formatINR(event.contractValue)}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-slate-500">Approved Budget</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{formatINR(event.approvedBudget)}</p>
                <p className="text-[10px] text-slate-400">Protected — never auto-overwritten</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-slate-500">Funds Received</p>
                <p className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">{formatINR(event.fundsReceived)}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-slate-500">Actual Expenses</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{formatINR(event.actualExpenses)}</p>
              </Card>
            </div>
            <Card>
              <CardHeader><CardTitle>Event Brief & Scope</CardTitle></CardHeader>
              <CardContent className="text-sm text-slate-600 space-y-2">
                <p>{event.description}</p>
                <p className="text-xs text-slate-500"><strong>Event Manager:</strong> {event.assignedManager} · <strong>Venue:</strong> {event.venueName}, {event.venueAddress}, {event.city}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'Requirements' && (
          <Card className="overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-medium text-slate-500 border-b">
                <tr>
                  <th className="px-4 py-2.5">Code</th>
                  <th className="px-4 py-2.5">Item / Service</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5 text-right">Qty</th>
                  <th className="px-4 py-2.5 text-right">Est. Total</th>
                  <th className="px-4 py-2.5">Vendor</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_REQUIREMENTS.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium text-teal-700">{r.reqCode}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{r.itemName}</td>
                    <td className="px-4 py-3 text-slate-600">{humanizeEnum(r.category)}</td>
                    <td className="px-4 py-3 text-right">{r.quantity} {r.unit}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatINR(r.estimatedTotal)}</td>
                    <td className="px-4 py-3 text-slate-600">{r.vendor}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Budget' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-medium text-slate-500 border-b">
                <tr>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-3 py-2.5 text-right">Planned</th>
                  <th className="px-3 py-2.5 text-right">Approved</th>
                  <th className="px-3 py-2.5 text-right">Committed PO</th>
                  <th className="px-3 py-2.5 text-right">Invoiced</th>
                  <th className="px-3 py-2.5 text-right">Actual Expense</th>
                  <th className="px-3 py-2.5 text-right">Paid</th>
                  <th className="px-4 py-2.5 text-right">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_BUDGETS.map((b) => (
                  <tr key={b.category}>
                    <td className="px-4 py-3 font-medium text-slate-900">{b.label}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-500">{formatINR(b.planned)}</td>
                    <td className="px-3 py-3 text-right tabular-nums font-semibold text-teal-800">{formatINR(b.approved)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatINR(b.committed)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatINR(b.invoiced)}</td>
                    <td className="px-3 py-3 text-right tabular-nums font-medium">{formatINR(b.actual)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-emerald-700">{formatINR(b.paid)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-rose-700">{formatINR(b.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Vendors' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Vendor</th><th className="px-4 py-2.5">Contact</th>
                  <th className="px-4 py-2.5">Rating</th><th className="px-4 py-2.5 text-right">Outstanding</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_VENDORS.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{v.vendorName}</td>
                    <td className="px-4 py-3 text-slate-600">{v.contactPerson} · {v.phone}</td>
                    <td className="px-4 py-3">★ {v.rating}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(v.outstandingBalance)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={v.approvalStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Quotations' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Quote #</th><th className="px-4 py-2.5">Vendor</th>
                  <th className="px-4 py-2.5">Item</th><th className="px-4 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_QUOTATIONS.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3 font-medium text-teal-700">{q.quotationNumber}</td>
                    <td className="px-4 py-3 font-medium">{q.vendorName}</td>
                    <td className="px-4 py-3 text-slate-600">{q.itemDescription}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatINR(q.totalAmount)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={q.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Purchase Orders' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">PO #</th><th className="px-4 py-2.5">Vendor</th>
                  <th className="px-4 py-2.5">Deadline</th><th className="px-4 py-2.5 text-right">Grand Total</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_POS.map((po) => (
                  <tr key={po.id}>
                    <td className="px-4 py-3 font-medium text-teal-700">{po.poNumber}</td>
                    <td className="px-4 py-3 font-medium">{po.vendorName}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(po.deliveryDeadline)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatINR(po.grandTotal)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={po.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Deliveries' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Code</th><th className="px-4 py-2.5">PO #</th>
                  <th className="px-4 py-2.5">Type</th><th className="px-4 py-2.5">Provider</th>
                  <th className="px-4 py-2.5 text-right">Received / Ordered</th><th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_DELIVERIES.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-medium text-teal-700">{d.deliveryCode}</td>
                    <td className="px-4 py-3">{d.poNumber}</td>
                    <td className="px-4 py-3">{humanizeEnum(d.deliveryType)}</td>
                    <td className="px-4 py-3 text-slate-600">{d.transportProvider}</td>
                    <td className="px-4 py-3 text-right font-medium">{d.receivedQty} / {d.orderedQty}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Participants' && (
          role === 'VENDOR' ? (
            <Card className="p-8 text-center max-w-lg mx-auto">
              <ShieldAlert className="h-10 w-10 text-amber-600 mx-auto" />
              <h2 className="mt-3 text-base font-bold text-slate-900">Access Restricted — PII Protection</h2>
              <p className="mt-1 text-sm text-slate-500">
                Vendor accounts cannot access personal participant information. This restriction is enforced on both backend APIs and the UI.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Event Participants ({eventParticipants.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Participants added here are automatically added to (or linked with) the{' '}
                    <Link href="/participants" className="font-medium text-teal-700 hover:underline">
                      main Participants directory
                    </Link>
                    .
                  </p>
                </div>
                {/* TODO: Enable after client approval
                {canManageParticipants && (
                  <Button size="sm" onClick={() => setShowAddParticipant(true)}>
                    <UserPlus className="h-3.5 w-3.5" /> Add Participant
                  </Button>
                )}
                */}
              </div>

              {participantNotice && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {participantNotice}
                  </span>
                  <button
                    onClick={() => setParticipantNotice(null)}
                    className="font-medium hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <Card className="overflow-x-auto">
                {eventParticipants.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <Users className="h-8 w-8 text-slate-300 mx-auto" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">No participants registered yet</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Add a new participant or link an existing profile from main Participants.
                      </p>
                    </div>
                    {/* TODO: Enable after client approval
                    {canManageParticipants && (
                      <Button size="sm" onClick={() => setShowAddParticipant(true)}>
                        <UserPlus className="h-3.5 w-3.5" /> Add First Participant
                      </Button>
                    )}
                    */}
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5">Name & Contact</th>
                        <th className="px-4 py-2.5">Origin City</th>
                        <th className="px-4 py-2.5">Category</th>
                        <th className="px-4 py-2.5">Registration</th>
                        <th className="px-4 py-2.5">Attendance</th>
                        <th className="px-4 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {eventParticipants.map((p) => (
                        <tr key={p.registrationId} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900">
                              {p.fullName} <span className="text-slate-400">({p.participantCode})</span>
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {p.email} · {p.phone}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{p.homeCity || '—'}</td>
                          <td className="px-4 py-3"><StatusBadge value={p.category} /></td>
                          <td className="px-4 py-3"><StatusBadge value={p.registrationStatus} /></td>
                          <td className="px-4 py-3"><StatusBadge value={p.attendanceStatus} /></td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {canManageParticipants && role !== 'CLIENT' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2.5 text-[11px]"
                                onClick={() => toggleCheckIn(p.id, event.id)}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {p.attendanceStatus === 'CHECKED_IN' ? 'Check Out' : 'Check In'}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>
            </div>
          )
        )}

        {activeTab === 'Travel' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Participant</th><th className="px-4 py-2.5">Route</th>
                  <th className="px-4 py-2.5">Mode & Provider</th><th className="px-4 py-2.5 text-right">Cost</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_TRAVEL.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{t.participantName}</td>
                    <td className="px-4 py-3 font-medium text-teal-800">{t.origin} → {t.destination}</td>
                    <td className="px-4 py-3 text-slate-600">{t.mode} · {t.provider}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(t.cost)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={t.bookingStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Accommodation' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Hotel</th><th className="px-4 py-2.5">Room</th>
                  <th className="px-4 py-2.5">Guests</th><th className="px-4 py-2.5 text-right">Cost</th>
                  <th className="px-4 py-2.5 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_ACCOMMODATION.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-medium">{a.hotelName}</td>
                    <td className="px-4 py-3">{a.roomType} #{a.roomNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{a.guests.join(', ')}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(a.bookingCost)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={a.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Tasks' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Task</th><th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Assignee</th><th className="px-4 py-2.5">Due</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_TASKS.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-medium">{t.title}</td>
                    <td className="px-4 py-3 text-slate-600">{t.department}</td>
                    <td className="px-4 py-3 text-slate-600">{t.assignee}</td>
                    <td className="px-4 py-3">{formatDate(t.dueDate)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Expenses' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Code</th><th className="px-4 py-2.5">Description</th>
                  <th className="px-4 py-2.5">Category</th><th className="px-4 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_EXPENSES.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-medium text-teal-700">{e.expenseCode}</td>
                    <td className="px-4 py-3">{e.description}</td>
                    <td className="px-4 py-3 text-slate-600">{humanizeEnum(e.category)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(e.totalAmount)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={e.approvalStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Invoices' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-4">
              <h3 className="text-sm font-semibold mb-3">Client Invoices</h3>
              <div className="space-y-2 text-xs">
                {DEMO_CLIENT_INVOICES.map((ci) => (
                  <div key={ci.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div><p className="font-semibold">{ci.invoiceNumber}</p><p className="text-slate-500">{ci.invoiceType}</p></div>
                    <div className="text-right"><p className="font-semibold tabular-nums">{formatINR(ci.grandTotal)}</p><StatusBadge value={ci.status} /></div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-sm font-semibold mb-3">Vendor Invoices</h3>
              <div className="space-y-2 text-xs">
                {DEMO_VENDOR_INVOICES.map((vi) => (
                  <div key={vi.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div><p className="font-semibold">{vi.invoiceNumber}</p><p className="text-slate-500">{vi.vendorName}</p></div>
                    <div className="text-right"><p className="font-semibold tabular-nums">{formatINR(vi.totalAmount)}</p><StatusBadge value={vi.status} /></div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'Payments' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Ref</th><th className="px-4 py-2.5">Party</th>
                  <th className="px-4 py-2.5">Direction</th><th className="px-4 py-2.5 text-right">Amount</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_PAYMENTS.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium">{p.ref}</td>
                    <td className="px-4 py-3">{p.party}</td>
                    <td className="px-4 py-3">{p.direction}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(p.amount)}</td>
                    <td className="px-4 py-3 text-right"><StatusBadge value={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Documents' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Document</th><th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Uploaded By</th><th className="px-4 py-2.5 text-right">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_DOCUMENTS.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{d.title}</td>
                    <td className="px-4 py-3"><StatusBadge value={d.category} /></td>
                    <td className="px-4 py-3 text-slate-600">{d.uploadedBy}</td>
                    <td className="px-4 py-3 text-right text-slate-500">{d.fileSize}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {activeTab === 'Reports' && (
          <Card className="p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900">Complete 18-Question Business Intelligence Report</p>
            <p className="text-xs text-slate-500">Inspect every financial, vendor, delivery, participant, and profit/loss answer for this event.</p>
            <Link href="/reports"><Button size="sm">Open Full 18-Question Report</Button></Link>
          </Card>
        )}

        {activeTab === 'Activity History' && (
          <Card className="p-5 space-y-3 text-xs">
            {[
              { time: '26 Dec 2026, 15:00', actor: 'Manoj Gowda', action: 'Verified delivery DEL-26001 (stage truss frame) at The Lalit Ashok.' },
              { time: '22 Dec 2026, 17:00', actor: 'Deepa Venkatesh', action: 'Confirmed vendor payment VPAY-26001 (₹30,864) to StageCraft Events.' },
              { time: '20 Dec 2026, 11:30', actor: 'Rohan Kulkarni', action: 'Selected quotation QT-26001 from StageCraft Events over Aura Event Decor.' },
              { time: '16 Dec 2026, 12:00', actor: 'Deepa Venkatesh', action: 'Confirmed advance receipt RCPT-26001 (₹3,12,500) from ABC Technologies.' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 border-l-2 border-teal-600 pl-3 py-1">
                <div>
                  <p className="font-semibold text-slate-900">{item.actor}</p>
                  <p className="text-slate-600">{item.action}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </Card>
        )}

        <AddParticipantModal
          open={showAddParticipant}
          onClose={() => setShowAddParticipant(false)}
          defaultEventId={event.id}
          onSuccess={(result) => {
            setParticipantNotice(
              result.isNewGlobalProfile
                ? `Added ${result.participant.fullName} (${result.participant.participantCode}) to this event and main Participants.`
                : result.isNewEventRegistration
                ? `Linked existing profile ${result.participant.fullName} (${result.participant.participantCode}) and registered for ${event.eventCode}.`
                : `Updated registration details for ${result.participant.fullName} (${result.participant.participantCode}).`
            );
          }}
        />
      </div>
    </AppShell>
  );
}
