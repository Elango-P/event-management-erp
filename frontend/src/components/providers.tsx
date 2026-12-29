'use client';

import React, { createContext, useContext, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { DEMO_USERS, type UserRole } from '@/lib/demoData';
import { ParticipantsProvider } from '@/components/participants/ParticipantsProvider';
import { CompaniesProvider } from '@/components/companies/CompaniesProvider';

interface AuthContextValue {
  user: (typeof DEMO_USERS)[UserRole];
  role: UserRole;
  switchRole: (role: UserRole) => void;
  apiMode: 'demo' | 'live';
  setApiMode: (m: 'demo' | 'live') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside Providers');
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
      })
  );
  const [role, setRole] = useState<UserRole>('SUPER_ADMIN');
  const [apiMode, setApiMode] = useState<'demo' | 'live'>('demo');

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider
          value={{
            user: DEMO_USERS[role],
            role,
            switchRole: setRole,
            apiMode,
            setApiMode,
          }}
        >
          <CompaniesProvider apiMode={apiMode}>
            <ParticipantsProvider apiMode={apiMode}>
              {children}
              <Toaster richColors position="bottom-right" closeButton />
            </ParticipantsProvider>
          </CompaniesProvider>
        </AuthContext.Provider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
