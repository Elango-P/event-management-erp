'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, FileText, IndianRupee, MapPin, Package, Truck, User } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, StatCard, StatusBadge } from '@/components/ui/primitives';
import {
  DEMO_DELIVERIES,
  DEMO_DOCUMENTS,
  DEMO_POS,
  DEMO_VENDORS,
} from '@/lib/demoData';
import { formatDate, formatINR, humanizeEnum } from '@/lib/utils';

export default function DeliveryDetailPage() {
  const params = useParams();
  const delivery = DEMO_DELIVERIES.find((d) => d.id === params.id) ?? DEMO_DELIVERIES[0];

  const po = DEMO_POS.find((p) => p.poNumber === delivery.poNumber);
  const vendor = DEMO_VENDORS.find((v) => v.vendorName === delivery.vendorName);
  const docs = DEMO_DOCUMENTS.filter((doc) => doc.fileName.includes(delivery.deliveryCode));

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link href="/deliveries" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Deliveries
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-teal-700">{delivery.deliveryCode}</span>
            <StatusBadge value={delivery.status} />
            <StatusBadge value={delivery.verificationStatus} />
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {delivery.deliveryCode} — {delivery.transportProvider}
          </h1>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
            <span>
              PO:{' '}
              {po ? (
                <Link href={`/procurement/${po.id}`} className="font-medium text-teal-700 hover:underline">
                  {delivery.poNumber}
                </Link>
              ) : (
                delivery.poNumber
              )}
            </span>
            <span>
              Vendor:{' '}
              {vendor ? (
                <Link href={`/vendors/${vendor.id}`} className="font-medium text-teal-700 hover:underline">
                  {delivery.vendorName}
                </Link>
              ) : (
                delivery.vendorName
              )}
            </span>
            <span className="inline-flex items-center gap-1"><Truck className="h-3.5 w-3.5 text-slate-400" /> {humanizeEnum(delivery.deliveryType)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Ordered Qty" value={String(delivery.orderedQty)} icon={Package} />
          <StatCard label="Received Qty" value={String(delivery.receivedQty)} icon={CheckCircle2} tone={delivery.receivedQty === delivery.orderedQty ? 'emerald' : 'amber'} />
          <StatCard label="Damaged / Missing" value={`${delivery.damagedQty} / ${delivery.missingQty}`} icon={AlertTriangle} />
          <StatCard label="Haulage Cost" value={formatINR(delivery.deliveryCharges)} icon={IndianRupee} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Route & Vehicle Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400">Pickup Location</p>
                <p className="mt-0.5 font-medium text-slate-900 inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" /> {delivery.pickupLocation}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Destination</p>
                <p className="mt-0.5 font-medium text-slate-900 inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" /> {delivery.destination}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Vehicle Number</p>
                <p className="mt-0.5 font-mono font-medium text-slate-900">{delivery.vehicleNumber}</p>
              </div>
              <div>
                <p className="text-slate-400">Driver</p>
                <p className="mt-0.5 font-medium text-slate-900 inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-slate-400" /> {delivery.driverName}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Proof of Delivery & Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {docs.length === 0 ? (
                <p className="text-slate-500">No proof-of-delivery documents uploaded yet.</p>
              ) : (
                docs.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-teal-700" />
                      <div>
                        <p className="font-semibold text-slate-900">{doc.title}</p>
                        <p className="text-[11px] text-slate-400">{doc.fileName} · {doc.fileSize} · {formatDate(doc.createdAt)}</p>
                      </div>
                    </div>
                    <StatusBadge value={doc.category} />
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
