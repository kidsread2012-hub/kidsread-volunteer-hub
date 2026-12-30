import React from 'react';
import { CheckCircle2, Circle, CircleDot, Clock, Info, Lightbulb } from 'lucide-react';
import Rich from '@/components/hub/Rich';

export const PAGE = 'max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-10 pb-28 md:pb-12';
export const CARD = 'rounded-2xl border border-border bg-card';

export function PageHeader({ title, children }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">{title}</h1>
      <p className="text-muted-foreground max-w-2xl">{children}</p>
    </header>
  );
}

/** Marks anything that is waiting for approved content. */
export function PlaceholderNote({ children = 'Placeholder until the approved content is added' }) {
  return (
    <p className="inline-flex items-start gap-2 rounded-lg border border-dashed border-amber-500 bg-amber-50 px-3 py-1.5 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
      <Info className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

const STATUS = {
  completed: { label: 'Completed', icon: CheckCircle2, cls: 'text-emerald-700 dark:text-emerald-300' },
  in_progress: { label: 'In progress', icon: CircleDot, cls: 'text-blue-700 dark:text-blue-300' },
  not_started: { label: 'Not started', icon: Circle, cls: 'text-muted-foreground' },
};

/** "58 minutes", or "2 hours" to the nearest half hour once it is long. */
export function totalTime(list) {
  const minutes = list.reduce((sum, m) => sum + (m.minutes ?? 0), 0);
  return minutes < 90 ? `${minutes} minutes` : `${Math.round(minutes / 30) / 2} hours`;
}

/** The time a module or part takes, always with a clock so it is easy to spot. */
export function TimeLabel({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${className}`}>
      <Clock className="w-4 h-4 text-primary" aria-hidden="true" /> {children}
    </span>
  );
}

/** A module that has been started shows the minutes left instead of "In progress". */
export function StatusLabel({ status, minutesLeft }) {
  const { label, icon: Icon, cls } = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${cls}`}>
      <Icon className="w-4 h-4" aria-hidden="true" />
      {status === 'in_progress' && minutesLeft ? `${minutesLeft} min left` : label}
    </span>
  );
}

export function ProgressBar({ value, max, label, bar = 'bg-primary' }) {
  return (
    <div>
      <p className="flex justify-between gap-4 text-sm font-medium mb-2">
        <span>{label}</span>
        <span className="text-muted-foreground shrink-0">
          {value} of {max}
        </span>
      </p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-2.5 rounded-full bg-muted overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${bar}`}
          style={{ width: `${max ? (value / max) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}

/** An explanation from the content files. A blank line starts a new paragraph. */
export function Explanation({ children }) {
  return children.split('\n\n').map((text) => (
    <p key={text} className="mt-2 first:mt-0"><Rich>{text}</Rich></p>
  ));
}

/** Feedback always carries an icon and words, never colour alone. */
export function Feedback({ correct, title, children }) {
  const Icon = correct ? CheckCircle2 : Lightbulb;
  return (
    <div
      className={`flex gap-3 rounded-xl border p-4 ${
        correct
          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100'
          : 'border-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100'
      }`}
    >
      <Icon className="w-5 h-5 mt-1 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold"><Rich>{title}</Rich></p>
        {children}
      </div>
    </div>
  );
}

/** Previous / Next controls for stepping through the items of an activity. */
export function Stepper({ index, count, onChange, noun = 'word' }) {
  if (count < 2) return null;
  const btn =
    'min-h-11 px-2 sm:px-4 rounded-lg border border-input text-sm font-medium hover:bg-accent disabled:opacity-40 disabled:hover:bg-transparent';
  return (
    <div className="flex items-center justify-between gap-2 pt-5 mt-6 border-t border-border">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onChange(index - 1)}>
        Previous {noun}
      </button>
      <span className="text-sm text-muted-foreground">
        {index + 1} of {count}
      </span>
      <button type="button" className={btn} disabled={index === count - 1} onClick={() => onChange(index + 1)}>
        Next {noun}
      </button>
    </div>
  );
}
