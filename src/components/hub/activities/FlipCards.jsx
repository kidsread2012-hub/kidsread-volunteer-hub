import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { HELP } from '@/components/hub/HelpBox';
import Rich from '@/components/hub/Rich';

/** Cards that reveal their explanation when selected. */
export default function FlipCards({ activity }) {
  const [open, setOpen] = useState([]);
  const toggle = (i) => setOpen(open.includes(i) ? open.filter((n) => n !== i) : [...open, i]);
  return (
    <ul className={`grid sm:grid-cols-2 gap-3 items-start ${activity.cards.length === 4 ? '' : 'lg:grid-cols-3'}`}>
      {activity.cards.map((card, i) => (
        <li key={card.title} className={`rounded-xl border-2 ${card.help ? HELP.box : 'border-border bg-card'}`}>
          <button
            type="button"
            aria-expanded={open.includes(i)}
            onClick={() => toggle(i)}
            className="w-full min-h-14 flex items-center justify-between gap-3 p-4 rounded-xl text-left font-semibold hover:bg-secondary"
          >
            <Rich>{card.title}</Rich>
            <ChevronDown
              className={`w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${open.includes(i) ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {open.includes(i) && (
            <div className="px-4 pb-4 space-y-2">
              <p><Rich>{card.text}</Rich></p>
              {card.steps && (
                <ol className="list-decimal pl-5 space-y-1.5 marker:font-semibold marker:text-primary">
                  {card.steps.map((step) => (
                    <li key={step}><Rich>{step}</Rich></li>
                  ))}
                </ol>
              )}
              {card.after && <p><Rich>{card.after}</Rich></p>}
              {card.example && (
                <p className="rounded-lg bg-secondary px-3 py-2">
                  <b>Example:</b> <Rich>{card.example}</Rich>
                </p>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
