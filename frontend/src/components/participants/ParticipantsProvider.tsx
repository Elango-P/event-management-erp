'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { DEMO_PARTICIPANTS, type UserRole } from '@/lib/demoData';

export const PARTICIPANT_CATEGORIES = [
  'EMPLOYEE',
  'GUEST',
  'VIP_GUEST',
  'SPEAKER',
  'PERFORMER',
  'ORGANIZER',
  'STAFF',
  'VISITOR',
  'DRIVER',
  'OTHER',
] as const;

export type ParticipantCategory = (typeof PARTICIPANT_CATEGORIES)[number];

export const CAN_MANAGE_PARTICIPANTS_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN',
  'EVENT_MANAGER',
  'OPERATIONS_STAFF',
  'CLIENT',
];

export interface GlobalParticipant {
  id: string;
  participantCode: string;
  fullName: string;
  employeeId?: string;
  email: string;
  phone: string;
  organization?: string;
  designation?: string;
  homeCity?: string;
  emergencyContact?: string;
  category: string;
  registrationStatus: string;
  attendanceStatus: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  participantId: string;
  category: string;
  registrationStatus: string;
  attendanceStatus: string;
  specialRequirements?: string;
  notes?: string;
}

export interface EventParticipantView extends GlobalParticipant {
  registrationId: string;
  eventId: string;
  specialRequirements?: string;
  notes?: string;
}

export interface ParticipantListItem extends GlobalParticipant {
  eventIds: string[];
  eventsAttended: number;
}

export interface RegisterParticipantInput {
  eventId: string;
  fullName: string;
  email: string;
  phone: string;
  employeeId?: string;
  organization?: string;
  designation?: string;
  homeCity?: string;
  emergencyContact?: string;
  category: ParticipantCategory;
  specialRequirements?: string;
  notes?: string;
}

export interface RegisterParticipantResult {
  participant: GlobalParticipant;
  registration: EventRegistration;
  isNewGlobalProfile: boolean;
  isNewEventRegistration: boolean;
}

interface StoredState {
  participants: GlobalParticipant[];
  registrations: EventRegistration[];
}

const STORAGE_KEY = 'eventflow_participants_state_v1';

const INITIAL_PARTICIPANTS: GlobalParticipant[] = DEMO_PARTICIPANTS.map((p) => ({
  id: p.id,
  participantCode: p.participantCode,
  fullName: p.fullName,
  employeeId: p.employeeId === '—' ? undefined : p.employeeId,
  email: p.email,
  phone: p.phone,
  organization: p.organization,
  designation: p.designation,
  homeCity: p.homeCity,
  category: p.category,
  registrationStatus: p.registrationStatus,
  attendanceStatus: p.attendanceStatus,
}));

const INITIAL_REGISTRATIONS: EventRegistration[] = [
  ...DEMO_PARTICIPANTS.map((p) => ({
    id: `reg-evt1-${p.id}`,
    eventId: 'evt-1',
    participantId: p.id,
    category: p.category,
    registrationStatus: p.registrationStatus,
    attendanceStatus: p.attendanceStatus,
  })),
  // Aravind Krishnan has eventsAttended: 2 in demoData
  {
    id: 'reg-evt3-p1',
    eventId: 'evt-3',
    participantId: 'p1',
    category: 'VIP_GUEST',
    registrationStatus: 'CONFIRMED',
    attendanceStatus: 'CHECKED_IN',
  },
];

interface ParticipantsContextValue {
  participants: ParticipantListItem[];
  registrations: EventRegistration[];
  getEventParticipants: (eventId: string) => EventParticipantView[];
  addParticipantToEvent: (input: RegisterParticipantInput) => Promise<RegisterParticipantResult>;
  toggleCheckIn: (participantId: string, eventId?: string) => void;
}

const ParticipantsContext = createContext<ParticipantsContextValue | null>(null);

export function useParticipants() {
  const ctx = useContext(ParticipantsContext);
  if (!ctx) throw new Error('useParticipants must be used inside ParticipantsProvider');
  return ctx;
}

function generateParticipantCode(existing: GlobalParticipant[]): string {
  const maxNum = existing.reduce((max, p) => {
    const match = p.participantCode.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return num > max ? num : max;
  }, 26000);
  return `PAR-${maxNum + 1}`;
}

export function ParticipantsProvider({
  apiMode,
  children,
}: {
  apiMode: 'demo' | 'live';
  children: React.ReactNode;
}) {
  const [participants, setParticipants] = useState<GlobalParticipant[]>(INITIAL_PARTICIPANTS);
  const [registrations, setRegistrations] = useState<EventRegistration[]>(INITIAL_REGISTRATIONS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredState>;
        if (Array.isArray(parsed.participants) && Array.isArray(parsed.registrations)) {
          setParticipants(parsed.participants);
          setRegistrations(parsed.registrations);
        }
      }
    } catch {
      // Ignore malformed storage and keep default seed state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredState = { participants, registrations };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota or storage unavailability errors
    }
  }, [participants, registrations, hydrated]);

  const participantList = useMemo<ParticipantListItem[]>(() => {
    const byParticipant = new Map<string, string[]>();
    for (const reg of registrations) {
      const list = byParticipant.get(reg.participantId) ?? [];
      if (!list.includes(reg.eventId)) list.push(reg.eventId);
      byParticipant.set(reg.participantId, list);
    }
    return participants.map((p) => {
      const eventIds = byParticipant.get(p.id) ?? [];
      return {
        ...p,
        eventIds,
        eventsAttended: eventIds.length,
      };
    });
  }, [participants, registrations]);

  const getEventParticipants = useCallback(
    (eventId: string): EventParticipantView[] => {
      const byId = new Map(participants.map((p) => [p.id, p]));
      const rows: EventParticipantView[] = [];
      for (const reg of registrations) {
        if (reg.eventId !== eventId) continue;
        const profile = byId.get(reg.participantId);
        if (!profile) continue;
        rows.push({
          ...profile,
          registrationId: reg.id,
          eventId: reg.eventId,
          category: reg.category,
          registrationStatus: reg.registrationStatus,
          attendanceStatus: reg.attendanceStatus,
          specialRequirements: reg.specialRequirements,
          notes: reg.notes,
        });
      }
      return rows;
    },
    [participants, registrations]
  );

  const addParticipantToEvent = useCallback(
    async (input: RegisterParticipantInput): Promise<RegisterParticipantResult> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const trimmedName = input.fullName.trim();
      const trimmedPhone = input.phone.trim();
      const cleanOptional = (v?: string) => (v && v.trim() ? v.trim() : undefined);

      const existingProfile = participants.find((p) => p.email.toLowerCase() === normalizedEmail);
      const existingReg = existingProfile
        ? registrations.find(
            (r) => r.eventId === input.eventId && r.participantId === existingProfile.id
          )
        : undefined;

      if (apiMode === 'live') {
        const res = await apiFetch<{
          success: boolean;
          data: {
            id: string;
            eventId: string;
            participantId: string;
            category: string;
            registrationStatus: string;
            attendanceStatus: string;
            specialRequirements?: string | null;
            notes?: string | null;
            participant: {
              id: string;
              participantCode: string;
              fullName: string;
              employeeId?: string | null;
              email: string;
              phone: string;
              organization?: string | null;
              designation?: string | null;
              homeCity?: string | null;
              emergencyContact?: string | null;
            };
          };
        }>('/participants/register', {
          method: 'POST',
          body: JSON.stringify({
            eventId: input.eventId,
            fullName: trimmedName,
            email: normalizedEmail,
            phone: trimmedPhone,
            employeeId: cleanOptional(input.employeeId),
            organization: cleanOptional(input.organization),
            designation: cleanOptional(input.designation),
            homeCity: cleanOptional(input.homeCity),
            emergencyContact: cleanOptional(input.emergencyContact),
            category: input.category,
            specialRequirements: cleanOptional(input.specialRequirements),
            notes: cleanOptional(input.notes),
          }),
        });

        const apiReg = res.data;
        const syncedProfile: GlobalParticipant = {
          id: apiReg.participant.id,
          participantCode: apiReg.participant.participantCode,
          fullName: apiReg.participant.fullName,
          employeeId: apiReg.participant.employeeId ?? undefined,
          email: apiReg.participant.email,
          phone: apiReg.participant.phone,
          organization: apiReg.participant.organization ?? undefined,
          designation: apiReg.participant.designation ?? undefined,
          homeCity: apiReg.participant.homeCity ?? undefined,
          emergencyContact: apiReg.participant.emergencyContact ?? undefined,
          category: apiReg.category,
          registrationStatus: apiReg.registrationStatus,
          attendanceStatus: apiReg.attendanceStatus,
        };
        const syncedReg: EventRegistration = {
          id: apiReg.id,
          eventId: apiReg.eventId,
          participantId: apiReg.participantId,
          category: apiReg.category,
          registrationStatus: apiReg.registrationStatus,
          attendanceStatus: apiReg.attendanceStatus,
          specialRequirements: apiReg.specialRequirements ?? undefined,
          notes: apiReg.notes ?? undefined,
        };

        setParticipants((prev) => {
          const idx = prev.findIndex((p) => p.id === syncedProfile.id || p.email.toLowerCase() === normalizedEmail);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = syncedProfile;
            return copy;
          }
          return [syncedProfile, ...prev];
        });
        setRegistrations((prev) => {
          const idx = prev.findIndex(
            (r) => r.eventId === syncedReg.eventId && r.participantId === syncedReg.participantId
          );
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = syncedReg;
            return copy;
          }
          return [syncedReg, ...prev];
        });

        return {
          participant: syncedProfile,
          registration: syncedReg,
          isNewGlobalProfile: !existingProfile,
          isNewEventRegistration: !existingReg,
        };
      }

      const nextProfile: GlobalParticipant = existingProfile
        ? {
            ...existingProfile,
            fullName: trimmedName,
            phone: trimmedPhone,
            employeeId: cleanOptional(input.employeeId) ?? existingProfile.employeeId,
            organization: cleanOptional(input.organization) ?? existingProfile.organization,
            designation: cleanOptional(input.designation) ?? existingProfile.designation,
            homeCity: cleanOptional(input.homeCity) ?? existingProfile.homeCity,
            emergencyContact: cleanOptional(input.emergencyContact) ?? existingProfile.emergencyContact,
            category: input.category,
          }
        : {
            id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            participantCode: generateParticipantCode(participants),
            fullName: trimmedName,
            employeeId: cleanOptional(input.employeeId),
            email: normalizedEmail,
            phone: trimmedPhone,
            organization: cleanOptional(input.organization),
            designation: cleanOptional(input.designation),
            homeCity: cleanOptional(input.homeCity),
            emergencyContact: cleanOptional(input.emergencyContact),
            category: input.category,
            registrationStatus: 'REGISTERED',
            attendanceStatus: 'PENDING',
          };

      const nextReg: EventRegistration = existingReg
        ? {
            ...existingReg,
            category: input.category,
            specialRequirements: cleanOptional(input.specialRequirements) ?? existingReg.specialRequirements,
            notes: cleanOptional(input.notes) ?? existingReg.notes,
          }
        : {
            id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            eventId: input.eventId,
            participantId: nextProfile.id,
            category: input.category,
            registrationStatus: 'REGISTERED',
            attendanceStatus: 'PENDING',
            specialRequirements: cleanOptional(input.specialRequirements),
            notes: cleanOptional(input.notes),
          };

      setParticipants((prev) => {
        if (existingProfile) {
          return prev.map((p) => (p.id === existingProfile.id ? nextProfile : p));
        }
        return [nextProfile, ...prev];
      });
      setRegistrations((prev) => {
        if (existingReg) {
          return prev.map((r) => (r.id === existingReg.id ? nextReg : r));
        }
        return [nextReg, ...prev];
      });

      return {
        participant: nextProfile,
        registration: nextReg,
        isNewGlobalProfile: !existingProfile,
        isNewEventRegistration: !existingReg,
      };
    },
    [apiMode, participants, registrations]
  );

  const toggleCheckIn = useCallback((participantId: string, eventId?: string) => {
    let nextStatus = 'CHECKED_IN';
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== participantId) return p;
        nextStatus = p.attendanceStatus === 'CHECKED_IN' ? 'CHECKED_OUT' : 'CHECKED_IN';
        return { ...p, attendanceStatus: nextStatus };
      })
    );
    setRegistrations((prev) =>
      prev.map((r) => {
        if (r.participantId !== participantId) return r;
        if (eventId && r.eventId !== eventId) return r;
        const status = r.attendanceStatus === 'CHECKED_IN' ? 'CHECKED_OUT' : 'CHECKED_IN';
        return {
          ...r,
          attendanceStatus: status,
          registrationStatus: status === 'CHECKED_IN' ? 'CONFIRMED' : r.registrationStatus,
        };
      })
    );
  }, []);

  const value = useMemo<ParticipantsContextValue>(
    () => ({
      participants: participantList,
      registrations,
      getEventParticipants,
      addParticipantToEvent,
      toggleCheckIn,
    }),
    [participantList, registrations, getEventParticipants, addParticipantToEvent, toggleCheckIn]
  );

  return <ParticipantsContext.Provider value={value}>{children}</ParticipantsContext.Provider>;
}
