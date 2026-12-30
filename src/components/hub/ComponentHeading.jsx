import React from 'react';
import { BookOpen, Presentation, Shapes, Zap } from 'lucide-react';

// One colour and icon for each part of the training, always with its name.
// "solid" sits behind icons and large numbers. "badge" also works behind small text.
const STYLE = {
  'getting-started': { icon: Presentation, solid: 'bg-slate-700 text-white', badge: 'bg-slate-700 text-white', bar: 'bg-slate-700' },
  read: { icon: BookOpen, solid: 'bg-nlb-blue text-white', badge: 'bg-nlb-blue text-white', bar: 'bg-nlb-blue' },
  play: { icon: Shapes, solid: 'bg-nlb-orange text-white', badge: 'bg-nlb-orange text-black', bar: 'bg-nlb-orange' },
  'power-up': { icon: Zap, solid: 'bg-nlb-red text-white', badge: 'bg-nlb-red text-white', bar: 'bg-nlb-red' },
};

export const componentStyle = (id) => STYLE[id].solid;
export const componentBar = (id) => STYLE[id].bar;

/** Small label that says which part of the curriculum something belongs to. */
export function ComponentBadge({ component }) {
  const { icon: Icon, badge } = STYLE[component.id];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${badge}`}>
      <Icon className="w-4 h-4" aria-hidden="true" />
      {component.title}
      {component.focus && <span className="font-normal">· {component.focus}</span>}
    </span>
  );
}

export function ComponentIcon({ component }) {
  const { icon: Icon, solid } = STYLE[component.id];
  return (
    <span className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center ${solid}`}>
      <Icon className="w-6 h-6" aria-hidden="true" />
    </span>
  );
}

export default function ComponentHeading({ component }) {
  return (
    <div className="flex items-center gap-4 mb-5">
      <ComponentIcon component={component} />
      <div>
        <h2 className="text-2xl font-bold">
          {[component.title, component.focus].filter(Boolean).join(': ')}
        </h2>
        {component.description && <p className="text-muted-foreground">{component.description}</p>}
      </div>
    </div>
  );
}
