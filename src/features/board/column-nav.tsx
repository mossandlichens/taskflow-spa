import { Button } from '@/components/ui/button';
import { type Status, statuses, statusNames } from '@/features/tasks';
import { usePrefersReducedMotion } from '@/lib/use-media-query';

import { columnHeadingId } from './element-ids';

interface ColumnNavProps {
  counts: Readonly<Record<Status, number>>;
}

/** On a phone the columns are one below the other, so these buttons stay in view and jump to them. */
export function ColumnNav({ counts }: ColumnNavProps) {
  const reducedMotion = usePrefersReducedMotion();

  const jumpTo = (status: Status) => {
    const heading = document.getElementById(columnHeadingId(status));
    heading?.closest('section')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    heading?.focus({ preventScroll: true });
  };

  return (
    <nav
      aria-label="Jump to column"
      className="sticky top-0 z-10 flex flex-wrap gap-2 border-b bg-background px-4 py-2 md:hidden"
    >
      {statuses.map((status) => (
        <Button
          key={status}
          variant="outline"
          size="lg"
          className="flex-auto px-1.5"
          aria-label={`Go to ${statusNames[status]}, ${counts[status]} ${counts[status] === 1 ? 'task' : 'tasks'}`}
          onClick={() => {
            jumpTo(status);
          }}
        >
          {statusNames[status]} {counts[status]}
        </Button>
      ))}
    </nav>
  );
}
