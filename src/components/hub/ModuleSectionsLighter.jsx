import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, Lightbulb } from 'lucide-react';
import { getModuleState, getResumePoint } from '@/services';
import { useHub } from './HubProvider';
import { ComponentIcon } from './ComponentHeading';
import { CARD } from './common';

/** The four parts of the training, to explore in any order. The part in use is open. */
export default function ModuleSectionsLighter() {
  const { components, modules, progress } = useHub();
  const resume = getResumePoint(modules, progress);
  const started = progress.activeModuleId !== null;

  return (
    <ul className="space-y-4">
      {components.map((c) => {
        const list = modules.filter((m) => m.component.id === c.id);
        const done = list.filter((m) => getModuleState(m, progress).status === 'completed').length;
        const complete = list.length > 0 && done === list.length;
        const open = started && resume?.module.component.id === c.id;
        const minutes = list.reduce((sum, m) => sum + (m.minutes ?? 0), 0);
        return (
          <li key={c.id}>
            <div className={`${CARD} overflow-hidden`}>
              <div className="p-4 sm:p-5 flex gap-4">
                <ComponentIcon component={c} />
                <div className="min-w-0">
                  <h3 className="text-xl font-bold">{[c.title, c.focus].filter(Boolean).join(': ')}</h3>
                  {!c.focus && !started && (
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-secondary text-secondary-foreground px-3 py-0.5 my-1 text-sm font-semibold">
                      <Lightbulb className="w-4 h-4" aria-hidden="true" /> A good place to start if you are new
                    </p>
                  )}
                  <p className="text-muted-foreground">{c.description ?? list[0]?.description}</p>
                  {c.note && <p className="mt-2 text-sm">{c.note}</p>}
                </div>
              </div>
              <details open={open} className="group border-t border-border">
                <summary className="flex items-center gap-2 min-h-12 px-4 sm:px-5 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-secondary focus-visible:-outline-offset-2">
                  <span className="flex-1">
                    <span className="font-medium">
                      {list.length} {list.length === 1 ? 'module' : 'modules'}
                      <span className="sr-only"> in {c.title}</span>
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {' '}
                      · about {minutes} min{done > 0 && ` · ${complete ? 'all' : `${done} of ${list.length}`} completed`}
                    </span>
                  </span>
                  <ChevronDown className="w-5 h-5 shrink-0 text-primary group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="border-t border-border divide-y divide-border">
                  {list.map((m) => (
                    <ModuleRow key={m.id} module={m} state={getModuleState(m, progress)} />
                  ))}
                </ul>
              </details>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ModuleRow({ module, state }) {
  const completed = state.status === 'completed';
  const status = { completed: 'Completed', in_progress: 'In progress' }[state.status];
  return (
    <li>
      <Link
        to={`/learning/${module.id}`}
        className="flex items-center gap-3 min-h-12 px-4 sm:px-5 py-2.5 hover:bg-secondary focus-visible:-outline-offset-2"
      >
        <span
          className={`w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center ${
            completed ? 'bg-primary border-primary text-primary-foreground' : status ? 'border-primary' : 'border-input'
          }`}
          aria-hidden="true"
        >
          {completed ? <Check className="w-4 h-4" /> : status && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
        </span>
        <span className="flex-1 min-w-0">{module.title}</span>
        <span className="shrink-0 text-sm text-muted-foreground">{status ?? (module.minutes && `${module.minutes} min`)}</span>
      </Link>
    </li>
  );
}
