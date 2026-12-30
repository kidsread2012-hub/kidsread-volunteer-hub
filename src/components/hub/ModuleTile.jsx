import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { getModuleState } from '@/services';
import { useHub } from './HubProvider';
import { ComponentIcon, componentStyle } from './ComponentHeading';
import { CARD, StatusLabel } from './common';

export default function ModuleTile({ module, heading: Heading }) {
  const { progress } = useHub();
  const state = getModuleState(module, progress);
  const onlyModule = module.title === module.component.title;
  const action = { completed: 'Review', in_progress: 'Continue', not_started: 'Start' }[state.status];
  return (
    <li className={`${CARD} p-5 flex flex-col`}>
      <div className="flex items-center justify-between gap-3">
        {module.number ? (
          <span className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold ${componentStyle(module.component.id)}`} aria-hidden="true">
            {module.number}
          </span>
        ) : (
          <ComponentIcon component={module.component} />
        )}
        <StatusLabel status={state.status} />
      </div>
      {module.number && <p className="text-sm text-muted-foreground mt-4">{module.label}</p>}
      {/* Getting Started is a section with one module, so its title is already in the heading above. */}
      {!onlyModule && <Heading className={`text-lg font-semibold ${module.number ? '' : 'mt-4'}`}>{module.title}</Heading>}
      <p className={`text-muted-foreground flex-1 ${onlyModule ? 'mt-4' : 'mt-1'}`}>{module.description}</p>
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-4">
        <Clock className="w-4 h-4" aria-hidden="true" />
        {!module.minutes ? 'Time to be confirmed' : state.status === 'in_progress' ? `About ${state.minutesLeft} min left` : `About ${module.minutes} minutes`}
      </p>
      {state.status === 'in_progress' && (
        <p className="text-sm text-muted-foreground mt-1">
          {state.done} of {state.total} screens completed
        </p>
      )}
      <Link
        to={`/learning/${module.id}`}
        aria-label={`${action} ${module.heading}`}
        className="mt-4 min-h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-primary text-primary font-medium hover:bg-secondary"
      >
        {action} <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </li>
  );
}
