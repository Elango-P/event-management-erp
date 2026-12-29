'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_COMPANIES } from '@/lib/demoData';
import { apiFetch } from '@/lib/api';

export type CompanyItem = (typeof DEMO_COMPANIES)[number];

export interface UpdateCompanyInput {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  gstNumber: string;
}

interface CompaniesContextValue {
  companies: CompanyItem[];
  updateCompany: (id: string, input: UpdateCompanyInput) => Promise<void>;
}

const STORAGE_KEY = 'eventflow_companies_v1';
const CompaniesContext = createContext<CompaniesContextValue | null>(null);

export function useCompanies() {
  const ctx = useContext(CompaniesContext);
  if (!ctx) throw new Error('useCompanies must be used inside CompaniesProvider');
  return ctx;
}

export function CompaniesProvider({
  children,
  apiMode,
}: {
  children: React.ReactNode;
  apiMode: 'demo' | 'live';
}) {
  const [companies, setCompanies] = useState<CompanyItem[]>(DEMO_COMPANIES);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CompanyItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCompanies(parsed);
        }
      }
    } catch {
      // Ignore storage errors and keep demo defaults
    }
  }, []);

  async function updateCompany(id: string, input: UpdateCompanyInput) {
    if (apiMode === 'live') {
      try {
        await apiFetch(`/companies/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        });
      } catch {
        // Fall back to local state update if live API is unavailable
      }
    }

    setCompanies((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...input } : c));
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  return (
    <CompaniesContext.Provider value={{ companies, updateCompany }}>
      {children}
    </CompaniesContext.Provider>
  );
}
