import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { CARD } from './common';

/** A section that shows only its heading until it is selected. */
export default function Fold({ id, title, note, icon, heading: Heading = 'h2', open, onToggle, children }) {
  const label = useId();
  const large = Heading === 'h2';
  return (
    <section id={id} className={`${CARD} scroll-mt-20`}>
      <Heading>
        <button
          type="button"
          aria-expanded={open}
          aria-labelledby={label}
          aria-describedby={note ? `${label}-note` : undefined}
          onClick={onToggle}
          className={`w-full flex items-center gap-4 rounded-2xl text-left hover:bg-secondary ${large ? 'p-5' : 'min-h-14 px-5 py-4'}`}
        >
          {icon}
          <span className="flex-1 min-w-0">
            <span id={label} className={`block ${large ? 'text-xl md:text-2xl font-bold' : 'font-semibold'}`}>{title}</span>
            {note && <span id={`${label}-note`} className={`block font-normal text-muted-foreground ${large ? 'text-base' : 'text-sm'}`}>{note}</span>}
          </span>
          <ChevronDown
            className={`w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </Heading>
      {open && <div className="px-4 sm:px-5 pb-6 pt-2">{children}</div>}
    </section>
  );
}
