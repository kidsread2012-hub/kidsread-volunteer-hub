import React from 'react';
import { BookOpen, Presentation, Shapes, Zap } from 'lucide-react';

// One colour and icon for each part of the training, always with its name.
const STYLE = {
  'getting-started': { icon: Presentation, cls: 'bg-secondary text-secondary-foreground' },
  read: { icon: BookOpen, cls: 'bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-50' },
  play: { icon: Shapes, cls: 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-50' },
  'power-up': { icon: Zap, cls: 'bg-teal-100 text-teal-900 dark:bg-teal-900 dark:text-teal-50' },
};

export const componentStyle = (id) => STYLE[id].cls;

/** Small label that says which part of the curriculum something belongs to. */
export function ComponentBadge({ component }) {
  const { icon: Icon, cls } = STYLE[component.id];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${cls}`}>
      <Icon className="w-4 h-4" aria-hidden="true" />
      {component.title}
      {component.focus && <span className="font-normal">· {component.focus}</span>}
    </span>
  );
}

export function ComponentIcon({ component }) {
  const { icon: Icon, cls } = STYLE[component.id];
  return (
    <span className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center ${cls}`}>
      <Icon className="w-6 h-6" aria-hidden="true" />
    </span>
  );
}

export default function ComponentHeading({ component, step }) {
  return (
    <div className="flex items-center gap-4 mb-5">
      <ComponentIcon component={component} />
      <div>
        {step && <p className="text-sm font-semibold text-muted-foreground">Step {step}</p>}
        <h2 className="text-2xl font-bold">
          {[component.title, component.focus].filter(Boolean).join(': ')}
        </h2>
        {component.description && <p className="text-muted-foreground">{component.description}</p>}
      </div>
    </div>
  );
}
