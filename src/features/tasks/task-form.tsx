import { type ReactNode, type SubmitEvent, useId, useRef, useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { priorityNames, statusNames } from './task-labels';
import { prioritySchema, statuses, type TaskDetails, taskDetailsSchema } from './task-schemas';

const statusItems = statuses.map((value) => ({ value, label: statusNames[value] }));
const priorityItems = prioritySchema.options.map((value) => ({
  value,
  label: priorityNames[value],
}));

interface SelectFieldProps {
  name: 'status' | 'priority';
  label: string;
  items: readonly { value: string; label: string }[];
  defaultValue: string;
}

function SelectField({ name, label, items, defaultValue }: SelectFieldProps) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select name={name} items={items} defaultValue={defaultValue}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

interface FormErrors {
  title?: string | undefined;
  dueDate?: string | undefined;
}

interface TaskFormProps {
  /** What the fields show first. */
  initial: TaskDetails;
  saveLabel: string;
  onSave: (details: TaskDetails) => void;
  /** An extra button at the start of the footer. */
  children?: ReactNode;
}

/** The fields keep their own values. They are read and checked together when the form is saved. */
export function TaskForm({ initial, saveLabel, onSave, children }: TaskFormProps) {
  const id = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const dueDateRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const save = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = taskDetailsSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (result.success) {
      onSave(result.data);
      return;
    }
    const { fieldErrors } = z.flattenError(result.error);
    setErrors({ title: fieldErrors.title?.[0], dueDate: fieldErrors.dueDate?.[0] });
    (fieldErrors.title ? titleRef : dueDateRef).current?.focus();
  };

  // Once an error shows, it follows what is typed.
  const recheckTitle = (title: string) => {
    if (!errors.title) return;
    const result = taskDetailsSchema.shape.title.safeParse(title);
    setErrors({ ...errors, title: result.error?.issues[0]?.message });
  };

  return (
    <form onSubmit={save} className="grid gap-4">
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.title)}>
          <FieldLabel htmlFor={`${id}-title`}>Title</FieldLabel>
          <Input
            ref={titleRef}
            id={`${id}-title`}
            name="title"
            defaultValue={initial.title}
            autoComplete="off"
            aria-required
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? `${id}-title-error` : undefined}
            onChange={(event) => {
              recheckTitle(event.target.value);
            }}
          />
          <FieldError id={`${id}-title-error`}>{errors.title}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-description`}>Description</FieldLabel>
          <Textarea
            id={`${id}-description`}
            name="description"
            defaultValue={initial.description}
            rows={3}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            name="status"
            label="Status"
            items={statusItems}
            defaultValue={initial.status}
          />
          <SelectField
            name="priority"
            label="Priority"
            items={priorityItems}
            defaultValue={initial.priority}
          />
        </div>
        <Field data-invalid={Boolean(errors.dueDate)}>
          <FieldLabel htmlFor={`${id}-due-date`}>Due date</FieldLabel>
          <Input
            ref={dueDateRef}
            id={`${id}-due-date`}
            name="dueDate"
            type="date"
            max="9999-12-31"
            defaultValue={initial.dueDate ?? ''}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? `${id}-due-date-error` : undefined}
          />
          <FieldError id={`${id}-due-date-error`}>{errors.dueDate}</FieldError>
        </Field>
      </FieldGroup>
      <DialogFooter>
        {children}
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit">{saveLabel}</Button>
      </DialogFooter>
    </form>
  );
}
