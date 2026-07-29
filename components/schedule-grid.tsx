'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { displayDuration, displayTime } from '@/lib/time';
import { cn } from '@/lib/utils';

type Block = {
  programme: string;
  start: string;
  end: string;
  durationMinutes: number;
  slug: string | null;
  filler: boolean;
};

function DayColumn({ blocks }: { blocks: Block[] }) {
  if (blocks.length === 0) {
    return <p className="py-8 text-muted-foreground">No programming listed for this day.</p>;
  }

  return (
    <ol className="divide-y divide-border">
      {blocks.map((block, i) => (
        <li
          key={`${block.start}-${i}`}
          className={cn('flex gap-4 py-3', block.filler && 'text-muted-foreground')}
        >
          <div className="w-24 shrink-0 font-mono text-xs tabular-nums text-muted-foreground sm:w-44 sm:text-sm">
            {displayTime(block.start)}
            <span className="hidden sm:inline"> – {displayTime(block.end)}</span>
          </div>
          <div className="min-w-0 flex-1">
            {block.slug ? (
              <Link
                href={`/shows/${block.slug}`}
                className="font-medium underline-offset-4 hover:text-primary hover:underline"
              >
                {block.programme}
              </Link>
            ) : (
              <span className={cn(!block.filler && 'font-medium')}>{block.programme}</span>
            )}
            {block.filler && (
              <Badge variant="outline" className="ml-2 align-middle text-[10px]">
                automated
              </Badge>
            )}
          </div>
          <div className="hidden w-16 shrink-0 text-right text-xs text-muted-foreground md:block">
            {displayDuration(block.durationMinutes)}
          </div>
        </li>
      ))}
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
          <DayColumn blocks={byDay[d] ?? []} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
