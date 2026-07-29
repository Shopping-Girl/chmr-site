'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { displayDuration, displayTime } from '@/lib/time';
import type { ShowType } from '@/lib/content';
import { cn } from '@/lib/utils';

type Block = {
  programme: string;
  start: string;
  end: string;
  durationMinutes: number;
  slug: string | null;
  filler: boolean;
  open: boolean;
  type: ShowType | null;
};

const TYPES: { type: ShowType; bg: string; dot: string }[] = [
  { type: 'Music', bg: 'bg-sched-music', dot: 'bg-sched-music-dot' },
  { type: 'Spoken word', bg: 'bg-sched-spoken', dot: 'bg-sched-spoken-dot' },
  { type: 'Mixed', bg: 'bg-sched-mixed', dot: 'bg-sched-mixed-dot' },
  { type: 'News', bg: 'bg-sched-news', dot: 'bg-sched-news-dot' },
];

function typeStyle(type: ShowType | null) {
  return TYPES.find((t) => t.type === type);
}

function FilterChips({
  active,
  onToggle,
}: {
  active: Set<ShowType>;
  onToggle: (t: ShowType) => void;
}) {
  return (
    <div className="scroll-x -mx-4 mb-5 flex gap-2 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by type">
      {TYPES.map(({ type, dot }) => {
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

function DayColumn({ blocks, activeTypes }: { blocks: Block[]; activeTypes: Set<ShowType> }) {
  if (blocks.length === 0) {
    return <p className="py-8 text-grey">No programming listed for this day.</p>;
  }

  const visible =
    activeTypes.size === 0 ? blocks : blocks.filter((b) => b.open || (b.type && activeTypes.has(b.type)));

  if (visible.length === 0) {
    return <p className="py-8 text-grey">No blocks match the selected filters for this day.</p>;
  }

  return (
    <ol className="divide-y divide-line">
      {visible.map((block, i) => {
        const style = typeStyle(block.type);
        return (
          <li
            key={`${block.start}-${i}`}
            className={cn(
              'flex flex-col gap-2 rounded-sm px-3 py-3 sm:flex-row sm:items-center sm:gap-4',
              block.open ? 'border border-dashed border-maroon/40 bg-cream-lt' : style?.bg
            )}
          >
            <div className="w-full shrink-0 font-mono text-xs tabular-nums text-grey sm:w-40 sm:text-sm">
              {displayTime(block.start)} – {displayTime(block.end)}
            </div>
            <div className="min-w-0 flex-1">
              {block.open ? (
                <Link
                  href="/get-involved/host-a-show"
                  className="font-bold text-maroon underline-offset-4 hover:underline"
                >
                  Slot available — apply to host
                </Link>
              ) : block.slug ? (
                <Link
                  href={`/shows/${block.slug}`}
                  className="font-bold text-ink underline-offset-4 hover:text-maroon hover:underline"
                >
                  {block.programme}
                </Link>
              ) : (
                <span className="font-bold text-ink">{block.programme}</span>
              )}
              {block.type && !block.open && (
                <p className="caption mt-0.5 flex items-center gap-1.5">
                  <span className={cn('size-2 shrink-0 rounded-full', style?.dot)} aria-hidden />
                  {block.type}
                </p>
              )}
            </div>
            <div className="shrink-0 text-xs text-grey sm:w-16 sm:text-right">
              {displayDuration(block.durationMinutes)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function ScheduleGrid({
  days,
  byDay,
  defaultDay,
}: {
  days: string[];
  byDay: Record<string, Block[]>;
  defaultDay: string;
}) {
  const [day, setDay] = useState(defaultDay);
  const [activeTypes, setActiveTypes] = useState<Set<ShowType>>(new Set());

  const toggleType = (t: ShowType) => {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  };

  // Stable, referentially-equal empty set so unfiltered renders don't re-run
  // the filter predicate identity check unnecessarily.
  const memoActiveTypes = useMemo(() => activeTypes, [activeTypes]);

  return (
    <div>
      <FilterChips active={memoActiveTypes} onToggle={toggleType} />

      <Tabs value={day} onValueChange={setDay}>
        <div className="scroll-x -mx-4 px-4">
          <TabsList className="w-max">
            {days.map((d) => (
              <TabsTrigger key={d} value={d}>
                <span className="sm:hidden">{d.slice(0, 3)}</span>
                <span className="hidden sm:inline">{d}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* forceMount keeps all seven days in the HTML. Radix hides the inactive
            ones, but crawlers and no-JS visitors still get the whole week —
            the schedule is the most-searched content on a radio station site. */}
        {days.map((d) => (
          <TabsContent key={d} value={d} className="mt-6" forceMount>
            <h2 className="sr-only">{d}</h2>
            <DayColumn blocks={byDay[d] ?? []} activeTypes={memoActiveTypes} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
