'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, StatusBadge } from '@/components/ui/primitives';
import { DEMO_DELIVERIES } from '@/lib/demoData';
import { formatINR, humanizeEnum } from '@/lib/utils';

export default function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState(DEMO_DELIVERIES);

  function markVerified(id: string) {
    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: 'VERIFIED', verificationStatus: 'VERIFIED', receivedQty: d.orderedQty }
          : d
      )
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Deliveries & Logistics</h1>
          <p className="text-sm text-slate-500">
            Track vendor direct deliveries and third-party logistics. Purchase orders remain Partially Delivered until all ordered quantities are verified.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {deliveries.map((d) => (
            <Card key={d.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      <Link href={`/deliveries/${d.id}`} className="hover:text-teal-700 hover:underline">
                        {d.deliveryCode}
                      </Link>{' '}
                      · <span className="text-teal-700">{d.poNumber}</span>
                    </p>
                    <p className="text-xs text-slate-500">{humanizeEnum(d.deliveryType)} — {d.transportProvider}</p>
                  </div>
                </div>
                <StatusBadge value={d.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                <div><span className="text-slate-400">Pickup:</span> <p className="font-medium text-slate-800">{d.pickupLocation}</p></div>
                <div><span className="text-slate-400">Destination:</span> <p className="font-medium text-slate-800">{d.destination}</p></div>
                <div><span className="text-slate-400">Vehicle / Driver:</span> <p className="font-medium text-slate-800">{d.vehicleNumber} · {d.driverName}</p></div>
                <div><span className="text-slate-400">Haulage Cost:</span> <p className="font-medium text-slate-800 tabular-nums">{formatINR(d.deliveryCharges)}</p></div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <div className="text-slate-600">
                  Received: <strong className="text-slate-900">{d.receivedQty} / {d.orderedQty}</strong> · Damaged: {d.damagedQty} · Missing: {d.missingQty}
                </div>
                {d.status !== 'VERIFIED' ? (
                  <Button size="sm" className="h-7 text-[11px]" onClick={() => markVerified(d.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verify Delivery
                  </Button>
                ) : (
                  <StatusBadge value="VERIFIED" />
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
