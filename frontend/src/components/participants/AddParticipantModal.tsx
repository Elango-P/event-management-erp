'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { UserPlus, X, Info, AlertCircle } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/primitives';
import { DEMO_EVENTS } from '@/lib/demoData';
import { humanizeEnum } from '@/lib/utils';
import {
  PARTICIPANT_CATEGORIES,
  useParticipants,
  type ParticipantCategory,
  type RegisterParticipantResult,
} from '@/components/participants/ParticipantsProvider';

interface AddParticipantModalProps {
  open: boolean;
  onClose: () => void;
  defaultEventId?: string;
  onSuccess?: (result: RegisterParticipantResult) => void;
}

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  category: 'GUEST' as ParticipantCategory,
  employeeId: '',
  organization: '',
  designation: '',
  homeCity: '',
  emergencyContact: '',
  specialRequirements: '',
  notes: '',
};

export function AddParticipantModal({
  open,
  onClose,
  defaultEventId,
  onSuccess,
}: AddParticipantModalProps) {
  const { participants, addParticipantToEvent } = useParticipants();
  const [eventId, setEventId] = useState(defaultEventId ?? DEMO_EVENTS[0].id);
  const [selectedExistingId, setSelectedExistingId] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setEventId(defaultEventId ?? DEMO_EVENTS[0].id);
      setSelectedExistingId('');
      setForm(EMPTY_FORM);
      setError(null);
    }
  }, [open, defaultEventId]);

  const matchedByEmail = useMemo(() => {
    const email = form.email.trim().toLowerCase();
    if (!email) return undefined;
    return participants.find((p) => p.email.toLowerCase() === email);
  }, [form.email, participants]);

  const targetEvent = DEMO_EVENTS.find((e) => e.id === eventId);

  if (!open) return null;

  function handleSelectExisting(id: string) {
    setSelectedExistingId(id);
    if (!id) {
      setForm(EMPTY_FORM);
      return;
    }
    const existing = participants.find((p) => p.id === id);
    if (!existing) return;
    setForm({
      fullName: existing.fullName,
      email: existing.email,
      phone: existing.phone,
      category: (PARTICIPANT_CATEGORIES.includes(existing.category as ParticipantCategory)
        ? existing.category
        : 'GUEST') as ParticipantCategory,
      employeeId: existing.employeeId ?? '',
      organization: existing.organization ?? '',
      designation: existing.designation ?? '',
      homeCity: existing.homeCity ?? '',
      emergencyContact: existing.emergencyContact ?? '',
      specialRequirements: '',
      notes: '',
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!eventId) {
      setError('Please select an event.');
      return;
    }
    if (form.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.phone.trim().length < 6) {
      setError('Phone number must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await addParticipantToEvent({
        eventId,
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        category: form.category,
        employeeId: form.employeeId,
        organization: form.organization,
        designation: form.designation,
        homeCity: form.homeCity,
        emergencyContact: form.emergencyContact,
        specialRequirements: form.specialRequirements,
        notes: form.notes,
      });
      onSuccess?.(result);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register participant.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-2xl p-5 sm:p-6 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Add Participant</h2>
              <p className="text-xs text-slate-500">
                Registers for the event and automatically adds or updates the profile in main Participants.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Event + optional existing participant quick-pick */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Event <span className="text-rose-500">*</span>
              </label>
              {defaultEventId && targetEvent ? (
                <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 truncate">
                  {targetEvent.eventCode} · {targetEvent.eventName}
                </div>
              ) : (
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                >
                  {DEMO_EVENTS.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.eventCode} · {ev.eventName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Link Existing Participant (optional)
              </label>
              <select
                value={selectedExistingId}
                onChange={(e) => handleSelectExisting(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              >
                <option value="">+ Create new participant profile</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.participantCode}) — {p.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {matchedByEmail && (
            <div className="flex items-start gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs text-teal-800">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Matches existing global profile <strong>{matchedByEmail.fullName}</strong> ({matchedByEmail.participantCode}). Submitting will update this profile and link them to the event without creating a duplicate.
              </span>
            </div>
          )}

          {/* Core Required Fields */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                placeholder="e.g. Priya Raman"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Email <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                type="email"
                placeholder="e.g. priya.r@company.in"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Phone <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                placeholder="+91 98400 00000"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as ParticipantCategory }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              >
                {PARTICIPANT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {humanizeEnum(cat)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Profile Fields */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Employee ID</label>
              <Input
                placeholder="e.g. ABC-1250"
                value={form.employeeId}
                onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Organization</label>
              <Input
                placeholder="e.g. ABC Technologies"
                value={form.organization}
                onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Designation</label>
              <Input
                placeholder="e.g. Tech Lead"
                value={form.designation}
                onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Origin / Home City</label>
              <Input
                placeholder="e.g. Chennai"
                value={form.homeCity}
                onChange={(e) => setForm((f) => ({ ...f, homeCity: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Emergency Contact</label>
              <Input
                placeholder="+91 98400 11111"
                value={form.emergencyContact}
                onChange={(e) => setForm((f) => ({ ...f, emergencyContact: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Special Requirements</label>
              <Input
                placeholder="e.g. Veg meal, wheelchair access"
                value={form.specialRequirements}
                onChange={(e) => setForm((f) => ({ ...f, specialRequirements: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Notes</label>
              <Input
                placeholder="Optional registration notes"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              <UserPlus className="h-3.5 w-3.5" />
              {submitting ? 'Saving...' : matchedByEmail ? 'Update & Register' : 'Add & Register'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
