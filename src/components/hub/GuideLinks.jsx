import React from 'react';
import { BookMarked, ExternalLink } from 'lucide-react';
import { useHub } from './HubProvider';
import { CARD } from './common';

/** Links to the guides that volunteers use to prepare a session. */
export default function GuideLinks({ children }) {
  const { play } = useHub();
  return (
    <div className={`${CARD} p-5 md:p-6`}>
      <h3 className="text-lg font-semibold">Prepare with the Volunteer Resource Guidebook</h3>
      <p className="mt-1">{children}</p>
      <ul className="mt-3 grid sm:grid-cols-2 gap-3">
        {play.guides.map((g) => (
          <li key={g.id}>
            <a
              href={g.url}
              target="_blank"
              rel="noreferrer"
              className="h-full flex items-start gap-3 rounded-xl border border-input p-4 hover:border-primary"
            >
              <BookMarked className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
              <span className="flex-1">
                <span className="block font-medium">{g.title}</span>
                {g.description && <span className="block text-sm text-muted-foreground">{g.description}</span>}
              </span>
              <ExternalLink className="w-4 h-4 mt-1 text-muted-foreground shrink-0" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
