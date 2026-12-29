'use client';

import React from 'react';
import Link from 'next/link';
import {
  CalendarRange,
  IndianRupee,
  TrendingUp,
  AlertCircle,
  Truck,
  Users,
  ClipboardCheck,
  Wallet,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, StatCard, StatusBadge, Button } from '@/components/ui/primitives';
import { useAuth } from '@/components/providers';
import { useParticipants } from '@/components/participants/ParticipantsProvider';
import {
  DEMO_EVENTS,
  DEMO_EXPENSES,
  DEMO_PAYMENTS,
  DEMO_POS,
  DEMO_DELIVERIES,
} from '@/lib/demoData';
import { formatDate, formatINR, ROLE_LABELS } from '@/lib/utils';

const PIE_COLORS = ['#0f766e', '#0d9488', '#14b8a6', '#5eead4', '#0284c7', '#f59e0b'];

export default function DashboardPage() {
  const { role, user } = useAuth();
  const { participants } = useParticipants();

  const totalContract = DEMO_EVENTS.reduce((s, e) => s + e.contractValue, 0);
  const totalBudget = DEMO_EVENTS.reduce((s, e) => s + e.approvedBudget, 0);
  const totalReceived = DEMO_EVENTS.reduce((s, e) => s + e.fundsReceived, 0);
  const totalCommitted = DEMO_EVENTS.reduce((s, e) => s + e.committedPO, 0);
  const totalExpenses = DEMO_EVENTS.reduce((s, e) => s + e.actualExpenses, 0);
  const vendorOutstanding = DEMO_EVENTS.reduce((s, e) => s + e.vendorOutstanding, 0);
  const clientOutstanding = Math.max(0, totalContract - totalReceived);
  const estimatedProfit = totalContract - totalBudget;
  const actualProfit = totalReceived - totalExpenses;
  const pendingApprovals =
    DEMO_POS.filter((p) => p.status === 'PENDING_APPROVAL').length +
    DEMO_EXPENSES.filter((e) => e.approvalStatus === 'PENDING').length;

  const financialChartData = [
    { name: 'Contract', amount: totalContract },
    { name: 'Received', amount: totalReceived },
    { name: 'Budget', amount: totalBudget },
    { name: 'Committed PO', amount: totalCommitted },
    { name: 'Actual Exp', amount: totalExpenses },
  ];

  const expenseBreakdown = Object.entries(
    DEMO_EXPENSES.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.totalAmount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name: name.replace('_', ' '), value }));

  const eventStatusData = Object.entries(
    DEMO_EVENTS.reduce<Record<string, number>>((acc, e) => {
      acc[e.status] = (acc[e.status] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([status, count]) => ({ status, count }));

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {ROLE_LABELS[role]} Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Welcome back, {user.fullName}. Here is the live financial and operational overview.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/reports">
              <Button variant="outline" size="sm">
                18-Question Report
              </Button>
            </Link>
            <Link href="/events/evt-1">
              <Button size="sm">
                Open ABC Annual Day <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Row 1 KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Events"
            value={String(DEMO_EVENTS.length)}
            subtext="2 active · 1 completed"
            icon={CalendarRange}
            tone="teal"
          />
          <StatCard
            label="Total Contract Value"
            value={formatINR(totalContract)}
            subtext={`Received: ${formatINR(totalReceived)}`}
            icon={IndianRupee}
            tone="default"
          />
          <StatCard
            label="Total Actual Expenses"
            value={formatINR(totalExpenses)}
            subtext={`Committed POs: ${formatINR(totalCommitted)}`}
            icon={Wallet}
            tone="amber"
          />
          <StatCard
            label="Actual Net Position"
            value={formatINR(actualProfit)}
            subtext={`Est. Profit: ${formatINR(estimatedProfit)}`}
            icon={TrendingUp}
            tone="emerald"
          />
        </div>

        {/* Row 2 Operational KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Client Outstanding"
            value={formatINR(clientOutstanding)}
            subtext="Pending client installments"
            icon={Clock}
            tone="amber"
          />
          <StatCard
            label="Vendor Outstanding"
            value={formatINR(vendorOutstanding)}
            subtext="Verified unpaid invoices"
            icon={AlertCircle}
            tone="rose"
          />
          <StatCard
            label="Pending Deliveries"
            value={String(DEMO_DELIVERIES.filter((d) => d.status !== 'VERIFIED').length)}
            subtext="Active logistics shipments"
            icon={Truck}
            tone="teal"
          />
          <StatCard
            label="Participants & Approvals"
            value={`${participants.length} / ${pendingApprovals}`}
            subtext="Registered · pending approvals"
            icon={Users}
            tone="default"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Financial Lifecycle Comparison (INR)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={financialChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                      tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatINR(value), 'Amount']}
                      contentStyle={{
                        borderRadius: 10,
                        backgroundColor: 'hsl(var(--popover))',
                        borderColor: 'hsl(var(--border))',
                        color: 'hsl(var(--popover-foreground))',
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="amount" fill="#0f766e" radius={[6, 6, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expense Breakdown by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {expenseBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatINR(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-muted-foreground">
                {expenseBreakdown.map((item, idx) => (
                  <div key={item.name} className="flex items-center gap-1.5 truncate">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Lists: Upcoming Events, Pending Approvals, Recent Transactions */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Upcoming & Active Events</CardTitle>
              <Link href="/events" className="text-xs font-medium text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-y border-border bg-muted/40 text-[11px] font-medium text-muted-foreground">
                      <th className="px-5 py-2.5">Event</th>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">City</th>
                      <th className="px-3 py-2.5 text-right">Budget</th>
                      <th className="px-5 py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {DEMO_EVENTS.map((ev) => (
                      <tr key={ev.id} className="transition-colors hover:bg-muted/40">
                        <td className="px-5 py-3">
                          <Link href={`/events/${ev.id}`} className="font-semibold text-foreground hover:text-primary">
                            {ev.eventName}
                          </Link>
                          <p className="text-[11px] text-muted-foreground">
                            {ev.eventCode} · {ev.clientName}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">{formatDate(ev.eventDate)}</td>
                        <td className="px-3 py-3 text-muted-foreground">{ev.city}</td>
                        <td className="px-3 py-3 text-right font-medium text-foreground tabular-nums">
                          {formatINR(ev.approvedBudget)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge value={ev.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {DEMO_POS.filter((p) => p.status === 'PENDING_APPROVAL').map((po) => (
                <div key={po.id} className="flex items-start justify-between gap-2 rounded-lg border border-amber-200/70 bg-amber-50/40 p-3 dark:border-amber-800/50 dark:bg-amber-950/30">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <ClipboardCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      <p className="text-xs font-semibold text-foreground">{po.poNumber}</p>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
                      {po.vendorName} · {formatINR(po.grandTotal)}
                    </p>
                  </div>
                  <Link href="/procurement">
                    <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]">
                      Review
                    </Button>
                  </Link>
                </div>
              ))}
              {DEMO_EXPENSES.filter((e) => e.approvalStatus === 'PENDING').map((exp) => (
                <div key={exp.id} className="flex items-start justify-between gap-2 rounded-lg border border-border p-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">{exp.expenseCode}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
                      {exp.description}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-foreground tabular-nums">
                      {formatINR(exp.totalAmount)}
                    </p>
                  </div>
                  <Link href="/finance">
                    <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]">
                      Approve
                    </Button>
                  </Link>
                </div>
              ))}
              <div className="pt-1 text-[11px] text-muted-foreground">
                <span className="font-medium text-foreground">Event pipeline:</span>{' '}
                {eventStatusData.map((s) => `${s.status} (${s.count})`).join(' · ')}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Financial Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Confirmed & Pending Transactions</CardTitle>
            <Link href="/finance" className="text-xs font-medium text-primary hover:underline">
              Open Ledger
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-y border-border bg-muted/40 text-[11px] font-medium text-muted-foreground">
                    <th className="px-5 py-2.5">Reference</th>
                    <th className="px-3 py-2.5">Direction</th>
                    <th className="px-3 py-2.5">Party</th>
                    <th className="px-3 py-2.5">Event</th>
                    <th className="px-3 py-2.5">Method</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {DEMO_PAYMENTS.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-muted/40">
                      <td className="px-5 py-2.5 font-medium text-foreground">{p.ref}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            p.direction === 'INCOMING'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-muted-foreground'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {p.direction}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-foreground">{p.party}</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{p.eventName}</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{p.method}</td>
                      <td className="px-3 py-2.5 text-right font-semibold text-foreground tabular-nums">
                        {p.direction === 'INCOMING' ? '+' : '-'}
                        {formatINR(p.amount)}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <StatusBadge value={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
