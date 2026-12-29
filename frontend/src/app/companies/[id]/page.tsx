'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  Mail,
  MapPin,
  Pencil,
  Phone,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/components/providers';
import { useCompanies, type UpdateCompanyInput } from '@/components/companies/CompaniesProvider';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  StatCard,
  StatusBadge,
} from '@/components/ui/primitives';
import { DEMO_CLIENT_INVOICES, DEMO_EVENTS, DEMO_PAYMENTS } from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

export default function CompanyDetailPage() {
  const params = useParams();
  const { role } = useAuth();
  const { companies, updateCompany } = useCompanies();
  const company = companies.find((c) => c.id === params.id) ?? companies[0];

  const isSuperAdmin = role === 'SUPER_ADMIN';
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<UpdateCompanyInput>({
    companyName: company.companyName,
    contactPerson: company.contactPerson,
    email: company.email,
    phone: company.phone,
    city: company.city,
    state: company.state,
    gstNumber: company.gstNumber,
  });

  useEffect(() => {
    setForm({
      companyName: company.companyName,
      contactPerson: company.contactPerson,
      email: company.email,
      phone: company.phone,
      city: company.city,
      state: company.state,
      gstNumber: company.gstNumber,
    });
  }, [company]);

  const events = DEMO_EVENTS.filter((e) => e.clientId === company.id);
  const invoices = DEMO_CLIENT_INVOICES.filter((inv) => inv.clientName === company.companyName);
  const payments = DEMO_PAYMENTS.filter((p) => p.party === company.companyName);
  const totalCollected = company.totalContract - company.outstanding;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.companyName.trim() || !form.contactPerson.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Company name, contact person, email, and phone are required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await updateCompany(company.id, {
        companyName: form.companyName.trim(),
        contactPerson: form.contactPerson.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        gstNumber: form.gstNumber.trim(),
      });
      setEditing(false);
      setNotice('Company details updated successfully.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href="/companies" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Companies
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-teal-700">{company.companyCode}</span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {company.eventsCount} events
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{company.companyName}</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" /> {company.contactPerson}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" /> {company.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" /> {company.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" /> {company.city}, {company.state}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileText className="h-3.5 w-3.5 text-slate-400" /> GST: {company.gstNumber}
              </span>
            </div>
          </div>

          {isSuperAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setError(null);
                setEditing(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" /> Edit Company Details
            </Button>
          )}
        </div>

        {notice && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {notice}
            </span>
            <button onClick={() => setNotice(null)} className="font-medium hover:underline">
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Contract Value" value={formatINR(company.totalContract)} icon={IndianRupee} tone="teal" />
          <StatCard label="Total Collected" value={formatINR(totalCollected)} icon={CheckCircle2} tone="emerald" />
          <StatCard
            label="Outstanding"
            value={formatINR(company.outstanding)}
            icon={Clock}
            tone={company.outstanding > 0 ? 'amber' : 'emerald'}
          />
          <StatCard label="Active Portfolio Events" value={String(events.length)} subtext={`${company.eventsCount} total`} icon={Calendar} />
        </div>

        {/* Events Portfolio */}
        <Card className="overflow-x-auto">
          <CardHeader>
            <CardTitle>Events Portfolio</CardTitle>
          </CardHeader>
          {events.length === 0 ? (
            <CardContent className="text-xs text-slate-500">No events linked to this client yet.</CardContent>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Event</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Date & Venue</th>
                  <th className="px-3 py-2.5 text-right">Contract</th>
                  <th className="px-3 py-2.5 text-right">Received</th>
                  <th className="px-5 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <Link href={`/events/${e.id}`} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
                        {e.eventName} <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <p className="text-[11px] text-slate-500">{e.eventCode} · PM: {e.assignedManager}</p>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{humanizeEnum(e.category)}</td>
                    <td className="px-3 py-3 text-slate-600">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3 text-slate-400" /> {formatDate(e.eventDate)}</span>
                      <p className="text-[11px] text-slate-400">{e.venueName}, {e.city}</p>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatINR(e.contractValue)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-emerald-700">{formatINR(e.fundsReceived)}</td>
                    <td className="px-5 py-3 text-right"><StatusBadge value={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {/* Client Invoices & Payments */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Client Invoices</CardTitle>
            </CardHeader>
            {invoices.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No invoices issued for this client.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Invoice #</th>
                    <th className="px-3 py-2.5">Type</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                    <th className="px-3 py-2.5 text-right">Outstanding</th>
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
                      <td className="px-3 py-2.5 text-slate-600">{humanizeEnum(inv.invoiceType)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{formatINR(inv.grandTotal)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums font-medium text-amber-700">{formatINR(inv.outstandingAmount)}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={inv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card className="overflow-x-auto">
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            {payments.length === 0 ? (
              <CardContent className="text-xs text-slate-500">No payments recorded for this client.</CardContent>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y text-[11px] font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Receipt</th>
                    <th className="px-3 py-2.5">Invoice</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-slate-900">{p.ref}</p>
                        <p className="text-[11px] text-slate-400">{p.method} · {p.txnRef}</p>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{p.invoiceNumber}</td>
                      <td className="px-3 py-2.5 text-slate-600">{formatDate(p.date)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-emerald-700">{formatINR(p.amount)}</td>
                      <td className="px-4 py-2.5 text-right"><StatusBadge value={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        {/* Super Admin Edit Company Modal */}
        {isSuperAdmin && editing && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
            onClick={() => setEditing(false)}
          >
            <Card className="w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                    Super Admin · {company.companyCode}
                  </p>
                  <h2 className="text-base font-bold text-slate-900">Edit Company Details</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
                {error && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Company Name</label>
                  <Input
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Contact Person</label>
                    <Input
                      value={form.contactPerson}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">GST Number</label>
                    <Input
                      value={form.gstNumber}
                      onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Email</label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
                    <Input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">City</label>
                    <Input
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">State</label>
                    <Input
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
