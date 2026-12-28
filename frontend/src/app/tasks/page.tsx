'use client';

import React, { useState } from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, StatusBadge } from '@/components/ui/primitives';
import { DEMO_TASKS } from '@/lib/demoData';
import { formatDate, humanizeEnum } from '@/lib/utils';

const COLUMNS = ['PENDING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'] as const;

export default function TasksPage() {
  const [tasks, setTasks] = useState(DEMO_TASKS);

  function advanceTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const idx = COLUMNS.indexOf(t.status as (typeof COLUMNS)[number]);
        const next = COLUMNS[(idx + 1) % COLUMNS.length];
        return { ...t, status: next };
      })
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Task Management — Kanban Board</h1>
          <p className="text-sm text-slate-500">Assign operational deliverables across departments and track progress to completion.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col);
            return (
              <div key={col} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-slate-700">{humanizeEnum(col)}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 border">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colTasks.map((t) => (
                    <Card key={t.id} className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-teal-700">{t.taskCode}</span>
                        <StatusBadge value={t.priority} />
                      </div>
                      <p className="text-xs font-semibold text-slate-900 leading-snug">{t.title}</p>
                      <p className="text-[11px] text-slate-500">{t.department} · {t.assignee}</p>
                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                          <Calendar className="h-3 w-3" /> {formatDate(t.dueDate)}
                        </span>
                        <Button variant="ghost" size="sm" className="h-6 px-1.5 text-[10px]" onClick={() => advanceTask(t.id)}>
                          Move <ArrowRight className="h-3 w-3" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                  {colTasks.length === 0 && (
                    <p className="py-6 text-center text-[11px] text-slate-400">No tasks</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
