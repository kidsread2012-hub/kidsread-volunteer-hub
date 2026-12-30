import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { getModuleState, getResumePoint } from '@/services';
import { useHub } from './HubProvider';
import { ComponentIcon } from './ComponentHeading';
import { CARD } from './common';

/** The whole training as numbered steps, with the learner's own step marked and open. */
export default function LearningPath() {
  const { components, modules, progress } = useHub();
  const resume = getResumePoint(modules, progress);
  const started = progress.activeModuleId !== null;

  return (
    <ol>
      {components.map((c, i) => {
        const list = modules.filter((m) => m.component.id === c.id);
        const done = list.filter((m) => getModuleState(m, progress).status === 'completed').length;
        const complete = list.length > 0 && done === list.length;
        const current = resume?.module.component.id === c.id;
        const minutes = list.reduce((sum, m) => sum + (m.minutes ?? 0), 0);
        const last = i === components.length - 1;
        return (
          <li key={c.id} className="relative flex gap-3 sm:gap-5 pb-5 last:pb-0">
            {!last && <span className={`absolute left-5 sm:left-6 top-6 -bottom-6 w-1 -translate-x-1/2 ${complete ? 'bg-primary' : 'bg-border'}`} aria-hidden="true" />}
            <span
              aria-hidden="true"
              className={`relative w-10 h-10 sm:w-12 sm:h-12 mt-4 shrink-0 rounded-full border-2 flex items-center justify-center text-lg font-bold ${
                complete || current ? 'bg-primary border-primary text-primary-foreground' : 'bg-card border-input'
              } ${current ? 'ring-4 ring-primary/25' : ''}`}
            >
              {complete ? <Check className="w-6 h-6" /> : i + 1}
            </span>
            <div className={`${CARD} flex-1 min-w-0 overflow-hidden ${current ? 'border-2 border-primary' : ''}`}>
              <div className="p-4 sm:p-5 flex gap-4">
                <span className="hidden sm:block">
                  <ComponentIcon component={c} />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-muted-foreground">
                    Step {i + 1}
                    {current && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-2.5 py-0.5">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {started ? 'You are here' : 'Start here'}
                      </span>
                    )}
                  </p>
                  <h3 className="text-xl font-bold">{[c.title, c.focus].filter(Boolean).join(': ')}</h3>
                  <p className="text-muted-foreground">{c.description ?? list[0]?.description}</p>
                  {c.note && <p className="mt-2 text-sm">{c.note}</p>}
                </div>
              </div>
              <details open={current} className="group border-t border-border">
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
                <ol className="border-t border-border divide-y divide-border">
                  {list.map((m) => (
                    <ModuleRow key={m.id} module={m} state={getModuleState(m, progress)} next={resume?.module.id === m.id} started={started} />
                  ))}
                </ol>
              </details>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ModuleRow({ module, state, next, started }) {
  const completed = state.status === 'completed';
  const status = completed ? 'Completed' : next ? (started ? 'Continue' : 'Start') : state.status === 'in_progress' ? 'In progress' : null;
  return (
    <li>
      <Link
        to={`/learning/${module.id}`}
        aria-current={next ? 'step' : undefined}
        className={`flex items-center gap-3 min-h-12 px-4 sm:px-5 py-2.5 hover:bg-secondary focus-visible:-outline-offset-2 ${next ? 'bg-secondary font-semibold' : ''}`}
      >
        <span
          className={`w-7 h-7 shrink-0 rounded-full border-2 text-sm font-bold flex items-center justify-center ${
            completed ? 'bg-primary border-primary text-primary-foreground' : next ? 'border-primary text-primary' : 'border-input'
          }`}
          aria-hidden="true"
        >
          {completed ? <Check className="w-4 h-4" /> : (module.number ?? 1)}
        </span>
        <span className="flex-1 min-w-0">
          {module.number && <span className="sr-only">Module {module.number}: </span>}
          {module.title}
        </span>
        <span className="shrink-0 text-sm text-muted-foreground">{status ?? (module.minutes && `${module.minutes} min`)}</span>
      </Link>
    </li>
  );
}
