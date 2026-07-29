'use client';

import { useState } from 'react';
import { List, LayoutGrid } from 'lucide-react';
import { ScheduleGrid } from '@/components/schedule-grid';
import { ScheduleWeekTable } from '@/components/schedule-week-table';
import type { LiveBlock, ShowType, WeekGridRow } from '@/lib/content';
import { SCHEDULE_TYPES } from '@/lib/schedule-visuals';
import { cn } from '@/lib/utils';

function FilterChips({ active, onToggle, onClear }: { active: Set<ShowType>; onToggle: (t: ShowType) => void; onClear: () => void }) {
  return (
    <div className="scroll-x -mx-4 mb-5 flex gap-2 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by type">
      <button
        type="button"
        onClick={onClear}
        aria-pressed={active.size === 0}
        className={cn(
          'shrink-0 rounded-full border px-[15px] py-[7px] text-[13px] font-bold transition-colors',
          active.size === 0 ? 'border-maroon bg-maroon text-white' : 'border-line bg-white text-ink hover:border-maroon/50'
        )}
      >
        View all
      </button>
      {SCHEDULE_TYPES.map(({ type, dot }) => {
        const selected = active.has(type);
        return (
          <button
            key={type}
            type="button"
            onClick={() => onToggle(type)}
            aria-pressed={selected}
            className={cn(
              'flex shrink-0 items-center gap-[7px] rounded-full border px-[15px] py-[7px] text-[13px] font-medium transition-colors',
              selected ? 'border-maroon bg-maroon text-white' : 'border-line bg-white text-ink hover:border-maroon/50'
            )}
          >
            <span className={cn('size-2.5 rounded-full', selected ? 'bg-white' : dot)} aria-hidden />
            {type}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Owns the type filter and the grid/list toggle, feeding both the week table
 * (desktop default) and the day-list (mobile default, and available on
 * desktop via the toggle — brief §14: "grid on desktop / list on mobile").
 * `mode` defaults to 'grid' so the server-rendered HTML already matches the
 * no-JS desktop default; only the toggle button needs JavaScript.
 */
export function ScheduleView({
  days,
  byDay,
  weekRows,
  defaultDay,
  current,
}: {
  days: string[];
  byDay: Record<string, LiveBlock[]>;
  weekRows: WeekGridRow[];
  defaultDay: string;
  current: { day: string; startMinutes: number } | null;
}) {
  const [activeTypes, setActiveTypes] = useState<Set<ShowType>>(new Set());
  const [mode, setMode] = useState<'grid' | 'list'>('grid');

  const toggleType = (t: ShowType) => {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  };

  const gridVisible = mode === 'grid';

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <FilterChips active={activeTypes} onToggle={toggleType} onClear={() => setActiveTypes(new Set())} />
        <button
          type="button"
          onClick={() => setMode(gridVisible ? 'list' : 'grid')}
          className="hidden shrink-0 items-center gap-1.5 rounded-[3px] border border-line px-3 py-2 text-[13px] font-bold text-ink hover:border-maroon/50 lg:inline-flex"
        >
          {gridVisible ? <List className="size-4" /> : <LayoutGrid className="size-4" />}
          {gridVisible ? 'View as list' : 'View as grid'}
        </button>
      </div>

      <div className={cn('hidden', gridVisible ? 'lg:block' : 'lg:hidden')}>
        <ScheduleWeekTable days={days} rows={weekRows} activeTypes={activeTypes} current={current} />
      </div>

      <div className={gridVisible ? 'lg:hidden' : 'lg:block'}>
        <ScheduleGrid days={days} byDay={byDay} defaultDay={defaultDay} activeTypes={activeTypes} />
      </div>
    </div>
  );
}
