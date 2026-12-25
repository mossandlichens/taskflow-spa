import { cva, type VariantProps } from 'class-variance-authority';
import { CalendarIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { type CalendarDay, formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { dueState } from './due-rules';
import { priorityNames } from './task-labels';
import { type Priority, type Status, type Task } from './task-schemas';

const priorityVariant = {
  low: 'outline',
  medium: 'secondary',
  high: 'default',
} as const satisfies Record<Priority, 'outline' | 'secondary' | 'default'>;

const cardVariants = cva('', {
  variants: {
    look: {
      resting:
        'relative has-[h3_:focus-visible]:ring-3 has-[h3_:focus-visible]:ring-ring has-[h3_:hover]:bg-muted',
      held: 'shadow-lg ring-3 ring-ring',
      /** The gap that shows where a held card will land. */
      gap: 'bg-transparent *:opacity-0',
    },
  },
});

interface DueLabelProps {
  dueDate: CalendarDay;
  state: 'overdue' | 'today' | 'dated';
  today: CalendarDay;
}

const dueLook = {
  overdue: 'font-medium text-destructive',
  today: 'font-medium',
  dated:
    'text-muted-foreground group-has-[h3_:hover]/card:text-foreground group-data-target/column:text-foreground',
} as const satisfies Record<DueLabelProps['state'], string>;

function dueText({ dueDate, state, today }: DueLabelProps): string {
  switch (state) {
    case 'overdue':
      return `Overdue, ${formatDay(dueDate, today)}`;
    case 'today':
      return 'Due today';
    case 'dated':
      return `Due ${formatDay(dueDate, today)}`;
  }
}

function DueLabel(props: DueLabelProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs', dueLook[props.state])}>
      <CalendarIcon aria-hidden className="size-3" />
      {dueText(props)}
    </span>
  );
}

interface TaskCardProps extends Required<VariantProps<typeof cardVariants>> {
  task: Task;
  status: Status;
  today: CalendarDay;
  /** The title as it should work here: a button on the board, plain text on a held card. */
  title: ReactNode;
  handle: ReactNode;
}

export function TaskCard({ task, status, today, title, handle, look }: TaskCardProps) {
  const { description, dueDate, priority } = task;
  const state = dueState(task, status, today);

  return (
    <Card size="sm" className={cardVariants({ look })}>
      <CardHeader>
        <CardTitle className="min-w-0 wrap-anywhere">
          <h3>{title}</h3>
        </CardTitle>
        {description !== '' && (
          <CardDescription className="line-clamp-2 wrap-anywhere group-has-[h3_:hover]/card:text-foreground group-data-target/column:text-foreground">
            {description}
          </CardDescription>
        )}
        <CardAction className="z-1 -mt-1 -mr-1">{handle}</CardAction>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2">
        <Badge variant={priorityVariant[priority]}>
          {priorityNames[priority]}
          <span className="sr-only"> priority</span>
        </Badge>
        {dueDate !== null && state !== 'none' && (
          <DueLabel dueDate={dueDate} state={state} today={today} />
        )}
      </CardContent>
    </Card>
  );
}
