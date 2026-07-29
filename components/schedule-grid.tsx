'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { displayDuration, displayTime } from '@/lib/time';
import type { ShowType } from '@/lib/content';
import { scheduleTypeStyle } from '@/lib/schedule-visuals';
import { cn } from '@/lib/utils';

type Block = {
  programme: string;
  start: string;
  end: string;
  durationMinutes: number;
  slug: string | null;
  href: string | null;
  filler: boolean;
  open: boolean;
  type: ShowType | null;
  caption: string | null;
};

/** One day's worth of blocks — the mobile/no-JS-default view (brief §14:
 * "Schedule is a list below 1024px, not a grid"). */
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
        const style = scheduleTypeStyle(block.type);
        return (
          <li
            key={`${block.start}-${i}`}
            className={cn(
              'flex flex-col gap-2 rounded-sm px-3 py-3 sm:flex-row sm:items-center sm:gap-4',
              block.open ? 'border border-dashed border-maroon/40 bg-surface-lt' : style?.bg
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
              ) : block.href ? (
                <Link
                  href={block.href}
                  className="font-bold text-ink underline-offset-4 hover:text-maroon hover:underline"
                >
                  {block.programme}
                </Link>
              ) : (
                <span className="font-bold text-ink">{block.programme}</span>
              )}
              {block.caption && !block.open && <p className="mt-0.5 text-sm text-grey">{block.caption}</p>}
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
  activeTypes,
}: {
  days: string[];
  byDay: Record<string, Block[]>;
  defaultDay: string;
  activeTypes: Set<ShowType>;
}) {
  const [day, setDay] = useState(defaultDay);

  return (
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
          <DayColumn blocks={byDay[d] ?? []} activeTypes={activeTypes} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
